import asyncio
import bcrypt
import json
import logging
import os
import secrets
import uuid
from contextlib import suppress
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Dict, List, Optional

import jwt
import requests
from dotenv import load_dotenv
from fastapi import (APIRouter, Depends, FastAPI, File, Form, HTTPException,
                     Query, Request, Response, UploadFile)
from fastapi.responses import StreamingResponse
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, EmailStr, Field
from pymongo import ASCENDING, DESCENDING, IndexModel
from starlette.middleware.cors import CORSMiddleware

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

UPLOAD_DIR = ROOT_DIR / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)
APP_NAME = "shinshutsu"
OFFICE = json.loads((ROOT_DIR / "office.json").read_text(encoding="utf-8"))
OFFICE_ADDRESS = OFFICE["address"]
OFFICE_LOCATION = f"{OFFICE['addressLocality']}, {OFFICE['addressRegion']}"
STORAGE_BASE = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"
STORAGE_URL = STORAGE_BASE.rstrip("/") + "/objstore/api/v1/storage"

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_ALGORITHM = "HS256"
LOCKOUT_LIMIT = 5
LOCKOUT_MINUTES = 15

INDEXES: dict[str, list[IndexModel]] = {
    "users": [IndexModel([("email", ASCENDING)], name="email", unique=True)],
    "login_attempts": [IndexModel([("identifier", ASCENDING)], name="identifier")],
    "password_reset_tokens": [IndexModel([("expires_at", ASCENDING)], name="expires_at", expireAfterSeconds=0)],
    "services": [IndexModel([("slug", ASCENDING)], name="slug", unique=True)],
    "projects": [IndexModel([("slug", ASCENDING)], name="slug", unique=True, sparse=True),
                 IndexModel([("kind", ASCENDING)], name="kind")],
    "blogs": [IndexModel([("slug", ASCENDING)], name="slug", unique=True)],
    "jobs": [IndexModel([("active", ASCENDING)], name="active")],
    "enquiries": [IndexModel([("created_at", DESCENDING)], name="created_at_desc")],
    "subscribers": [IndexModel([("email", ASCENDING)], name="email", unique=True)],
    "applications": [IndexModel([("created_at", DESCENDING)], name="created_at_desc")],
    "chat_messages": [IndexModel([("session_id", ASCENDING)], name="session_id")],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logging.getLogger(__name__).error("ensure_indexes(%s): %s", collection, exc)


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def new_id() -> str:
    return str(uuid.uuid4())


def clean(doc: Optional[dict]) -> Optional[dict]:
    if doc is None:
        return None
    doc.pop("_id", None)
    return doc


ALIVE = {"is_deleted": {"$ne": True}}


# ---------------- object storage (private file storage for CVs) ----------------
_storage_key: Optional[str] = None


def init_storage(force: bool = False) -> str:
    global _storage_key
    if _storage_key and not force:
        return _storage_key
    resp = requests.post(f"{STORAGE_URL}/init", json={"emergent_key": os.environ["EMERGENT_LLM_KEY"]}, timeout=30)
    resp.raise_for_status()
    _storage_key = resp.json()["storage_key"]
    return _storage_key


def put_object(path: str, data: bytes, content_type: str) -> dict:
    key = init_storage()
    resp = requests.put(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": key, "Content-Type": content_type},
                        data=data, timeout=120)
    resp.raise_for_status()
    return resp.json()


def get_object(path: str):
    key = init_storage()
    resp = requests.get(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": key}, timeout=60)
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")


# ---------------- auth helpers ----------------
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except Exception:
        return False


def get_jwt_secret() -> str:
    secret = os.environ.get("JWT_SECRET")
    if not secret:
        raise HTTPException(status_code=500, detail="JWT_SECRET not configured")
    return secret


def create_access_token(user_id: str, email: str) -> str:
    payload = {"sub": user_id, "email": email, "exp": datetime.now(timezone.utc) + timedelta(minutes=15), "type": "access"}
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)


def create_refresh_token(user_id: str) -> str:
    payload = {"sub": user_id, "exp": datetime.now(timezone.utc) + timedelta(days=7), "type": "refresh"}
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)


def set_auth_cookies(response: Response, user_id: str, email: str) -> None:
    response.set_cookie(key="access_token", value=create_access_token(user_id, email), httponly=True, secure=os.getenv("LOCAL_DEV") != "1",
                        samesite="lax" if os.getenv("LOCAL_DEV") == "1" else "none", max_age=900, path="/")
    response.set_cookie(key="refresh_token", value=create_refresh_token(user_id), httponly=True, secure=os.getenv("LOCAL_DEV") != "1",
                        samesite="lax" if os.getenv("LOCAL_DEV") == "1" else "none", max_age=604800, path="/")


def user_out(u: dict) -> dict:
    return {"id": u.get("id"), "email": u.get("email"), "name": u.get("name", ""),
            "role": u.get("role", "client"), "company": u.get("company", "")}


async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"id": payload["sub"]})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user_out(user)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


async def require_admin(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user


# ---------------- models ----------------
class UserCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    company: Optional[str] = Field(default=None, max_length=160)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class ForgotIn(BaseModel):
    email: EmailStr


class ResetIn(BaseModel):
    token: str
    password: str = Field(min_length=8, max_length=128)


class ServiceIn(BaseModel):
    slug: str = Field(min_length=2, max_length=80)
    title: str = Field(min_length=2, max_length=120)
    tagline: str = Field(default="", max_length=300)
    description: str = Field(default="", max_length=8000)
    features: List[str] = Field(default_factory=list)
    tech: List[str] = Field(default_factory=list)
    icon: str = Field(default="Sparkles", max_length=40)
    image_url: str = Field(default="", max_length=500)
    order: int = 0
    active: bool = True


class ProjectIn(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    slug: Optional[str] = Field(default=None, max_length=120)
    kind: str = Field(default="case_study", pattern="^(case_study|client_project)$")
    client_email: Optional[EmailStr] = None
    category: str = Field(default="", max_length=120)
    description: str = Field(default="", max_length=8000)
    challenge: str = Field(default="", max_length=8000)
    solution: str = Field(default="", max_length=8000)
    results: List[str] = Field(default_factory=list)
    tech: List[str] = Field(default_factory=list)
    image_url: str = Field(default="", max_length=500)
    year: str = Field(default="", max_length=10)
    status: str = Field(default="In Progress", max_length=60)
    progress: int = Field(default=0, ge=0, le=100)
    milestones: List[Dict] = Field(default_factory=list)
    updates: List[Dict] = Field(default_factory=list)


class BlogIn(BaseModel):
    title: str = Field(min_length=2, max_length=250)
    slug: Optional[str] = Field(default=None, max_length=180)
    excerpt: str = Field(default="", max_length=600)
    content: str = Field(default="", max_length=40000)
    category: str = Field(default="Insights", max_length=80)
    author: str = Field(default="Team Shinshutsu", max_length=120)
    image_url: str = Field(default="", max_length=500)
    read_time: str = Field(default="5 min read", max_length=40)


class JobIn(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    department: str = Field(default="Engineering", max_length=80)
    location: str = Field(default=OFFICE_LOCATION, max_length=160)
    job_type: str = Field(default="Full-time", max_length=60)
    description: str = Field(default="", max_length=8000)
    requirements: List[str] = Field(default_factory=list)
    active: bool = True


class EnquiryIn(BaseModel):
    type: str = Field(default="enquiry", pattern="^(enquiry|quote|contact)$")
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    phone: str = Field(default="", max_length=30)
    company: str = Field(default="", max_length=160)
    service: str = Field(default="", max_length=120)
    budget: str = Field(default="", max_length=60)
    message: str = Field(min_length=1, max_length=5000)
    source: str = Field(default="", max_length=160)


class NewsletterIn(BaseModel):
    email: EmailStr


class ApplicationIn(BaseModel):
    job_id: str
    name: str = Field(max_length=120)
    email: EmailStr
    phone: str = Field(default="", max_length=30)
    cover_note: str = Field(default="", max_length=4000)


class SettingsIn(BaseModel):
    whatsapp_number: str = Field(default="", max_length=30)
    ga4_id: str = Field(default="", max_length=40)
    contact_email: str = Field(default="", max_length=160)
    contact_phone: str = Field(default="", max_length=30)
    address: str = Field(default="", max_length=400)
    map_query: str = Field(default="", max_length=300)
    chatbot_enabled: bool = True
    chatbot_prompt: str = Field(default="", max_length=4000)


class ChatIn(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    session_id: Optional[str] = Field(default=None, max_length=80)


class StatusIn(BaseModel):
    status: str = Field(min_length=1, max_length=60)


class ResetOut(BaseModel):
    ok: bool = True


DEFAULT_SYSTEM_PROMPT = (
    "You are 'Shiv', the website assistant for Shinshutsu Innovations Private Limited, a software company based at "
    f"{OFFICE_ADDRESS}. "
    "Services: App Development, Website Development, CRM Development, Software Development, Chatbot Creation, E-commerce, API Integration and Business Intelligence Dashboards. "
    "Contact email: hr@shinshutsuinnovations.com. Reply ONLY in English, concise (under 120 words), warm and professional. "
    "For pricing, timelines or HR queries, invite the user to share their requirement or email hr@shinshutsuinnovations.com. "
    "Never invent facts, prices or client names about the company."
)

PUBLIC_SETTINGS_FIELDS = ["whatsapp_number", "ga4_id", "contact_email", "contact_phone", "address", "map_query",
                          "chatbot_enabled"]


async def get_settings() -> dict:
    doc = await db.settings.find_one({"key": "site"})
    if not doc:
        base = {"key": "site", "whatsapp_number": "", "ga4_id": "",
                "contact_email": "hr@shinshutsuinnovations.com", "contact_phone": "+91 87418 73143",
                "address": OFFICE_ADDRESS,
                "map_query": OFFICE_ADDRESS,
                "chatbot_enabled": True, "chatbot_prompt": DEFAULT_SYSTEM_PROMPT}
        await db.settings.insert_one(base)
        doc = base
    # Resolve previously seeded site settings against the current office without
    # changing the database or replacing a customised assistant prompt.
    elif doc.get("address") and doc["address"] != OFFICE_ADDRESS:
        previous_address = doc["address"]
        if doc.get("chatbot_prompt") == DEFAULT_SYSTEM_PROMPT.replace(OFFICE_ADDRESS, previous_address):
            doc.update(address=OFFICE_ADDRESS, map_query=OFFICE_ADDRESS, chatbot_prompt=DEFAULT_SYSTEM_PROMPT)
    return clean(doc)


# ---------------- app + router ----------------
app = FastAPI()
api_router = APIRouter(prefix="/api")


@api_router.get("/")
async def root():
    return {"message": "Shinshutsu Innovations API", "ok": True}


@api_router.get("/health")
async def health():
    return {"ok": True}


@api_router.get("/settings/public")
async def public_settings():
    s = await get_settings()
    return {k: s.get(k) for k in PUBLIC_SETTINGS_FIELDS}


# ---------------- auth endpoints ----------------
@api_router.post("/auth/register")
async def register(input: UserCreate, response: Response):
    email = input.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="An account with this email already exists")
    user = {"id": new_id(), "email": email, "password_hash": hash_password(input.password), "name": input.name,
            "role": "client", "company": input.company or "", "created_at": now_iso()}
    await db.users.insert_one(user)
    set_auth_cookies(response, user["id"], email)
    return user_out(user)


def check_lockout(identifier: str):
    doc = db_sync = None
    return doc


@api_router.post("/auth/login")
async def login(input: UserLogin, request: Request, response: Response):
    email = input.email.lower()
    ip = request.client.host if request.client else "unknown"
    identifier = f"{ip}:{email}"
    attempt = await db.login_attempts.find_one({"identifier": identifier})
    if attempt and attempt.get("count", 0) >= LOCKOUT_LIMIT:
        locked_since = attempt.get("updated_at")
        try:
            locked_dt = datetime.fromisoformat(locked_since)
            if datetime.now(timezone.utc) - locked_dt < timedelta(minutes=LOCKOUT_MINUTES):
                raise HTTPException(status_code=429, detail="Too many failed attempts. Try again in 15 minutes.")
        except (TypeError, ValueError):
            pass
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(input.password, user.get("password_hash", "")):
        await db.login_attempts.update_one({"identifier": identifier},
                                           {"$inc": {"count": 1}, "$set": {"updated_at": now_iso()}}, upsert=True)
        raise HTTPException(status_code=401, detail="Invalid email or password")
    await db.login_attempts.delete_one({"identifier": identifier})
    set_auth_cookies(response, user["id"], email)
    return user_out(user)


@api_router.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")
    return {"ok": True}


@api_router.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return user


@api_router.post("/auth/refresh")
async def refresh(request: Request, response: Response):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=401, detail="No refresh token")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"id": payload["sub"]})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        set_auth_cookies(response, user["id"], user["email"])
        return user_out(user)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Session expired, please log in again")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


@api_router.post("/auth/forgot-password")
async def forgot_password(input: ForgotIn):
    email = input.email.lower()
    user = await db.users.find_one({"email": email})
    if user:
        token = secrets.token_urlsafe(32)
        await db.password_reset_tokens.insert_one(
            {"token": token, "email": email, "used": False, "expires_at": datetime.now(timezone.utc) + timedelta(hours=1)})
        logging.getLogger(__name__).info("Password reset link for %s: /reset-password?token=%s", email, token)
    return {"ok": True, "message": "If that email exists, a reset link has been sent."}


@api_router.post("/auth/reset-password")
async def reset_password(input: ResetIn):
    rec = await db.password_reset_tokens.find_one({"token": input.token, "used": False})
    if not rec:
        raise HTTPException(status_code=400, detail="Invalid or expired reset link")
    if datetime.fromisoformat(rec["expires_at"]) < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="This reset link has expired")
    await db.users.update_one({"email": rec["email"]}, {"$set": {"password_hash": hash_password(input.password)}})
    await db.password_reset_tokens.update_one({"token": input.token}, {"$set": {"used": True}})
    return {"ok": True}


# ---------------- public content ----------------
@api_router.get("/services")
async def list_services():
    items = await db.services.find({"active": True, **ALIVE}, {"_id": 0}).sort("order", ASCENDING).to_list(50)
    return items


@api_router.get("/services/{slug}")
async def get_service(slug: str):
    doc = await db.services.find_one({"slug": slug, "active": True, **ALIVE}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Service not found")
    return doc


@api_router.get("/portfolio")
async def list_portfolio(category: Optional[str] = None):
    q = {"kind": "case_study", **ALIVE}
    if category and category != "All":
        q["category"] = category
    items = await db.projects.find(q, {"_id": 0}).sort("year", DESCENDING).to_list(50)
    return items


@api_router.get("/portfolio/{slug}")
async def get_case_study(slug: str):
    doc = await db.projects.find_one({"slug": slug, "kind": "case_study", **ALIVE}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Case study not found")
    return doc


@api_router.get("/blogs")
async def list_blogs(category: Optional[str] = None):
    q = {**ALIVE}
    if category and category != "All":
        q["category"] = category
    items = await db.blogs.find(q, {"_id": 0}).sort("created_at", DESCENDING).to_list(100)
    return items


@api_router.get("/blogs/{slug}")
async def get_blog(slug: str):
    doc = await db.blogs.find_one({"slug": slug, **ALIVE}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Post not found")
    return doc


@api_router.get("/jobs")
async def list_jobs():
    return await db.jobs.find({"active": True, **ALIVE}, {"_id": 0}).sort("created_at", DESCENDING).to_list(100)


@api_router.post("/enquiries")
async def create_enquiry(input: EnquiryIn):
    doc = input.model_dump()
    doc.update({"id": new_id(), "status": "new", "created_at": now_iso()})
    await db.enquiries.insert_one(doc)
    return {"ok": True, "id": doc["id"]}


@api_router.post("/newsletter")
async def subscribe(input: NewsletterIn):
    email = input.email.lower()
    await db.subscribers.update_one({"email": email}, {"$setOnInsert": {"id": new_id(), "email": email, "created_at": now_iso()}},
                                    upsert=True)
    return {"ok": True}


ALLOWED_CV_EXT = {"pdf", "doc", "docx"}
MAX_CV_SIZE = 10 * 1024 * 1024


@api_router.post("/applications")
async def create_application(
    job_id: str = Form(...), name: str = Form(...), email: EmailStr = Form(...),
    phone: str = Form(""), cover_note: str = Form(""),
    cv: Optional[UploadFile] = File(None),
):
    job = await db.jobs.find_one({"id": job_id, **ALIVE})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    cv_path, cv_filename, cv_size = "", "", 0
    if cv is not None and cv.filename:
        ext = cv.filename.split(".")[-1].lower() if "." in cv.filename else ""
        if ext not in ALLOWED_CV_EXT:
            raise HTTPException(status_code=400, detail="CV must be a PDF or Word document")
        data = await cv.read()
        if len(data) > MAX_CV_SIZE:
            raise HTTPException(status_code=413, detail="CV must be under 10 MB")
        cv_filename, cv_size = cv.filename, len(data)
        storage_name = f"{new_id()}.{ext}"
        try:
            result = put_object(f"{APP_NAME}/cv/{storage_name}", data, cv.content_type or "application/octet-stream")
            cv_path = result["path"]
        except Exception as exc:
            logging.getLogger(__name__).warning("Object storage unavailable, saving CV locally: %s", exc)
            local_target = UPLOAD_DIR / storage_name
            local_target.write_bytes(data)
            cv_path = f"local:{storage_name}"
    doc = {"id": new_id(), "job_id": job_id, "job_title": job.get("title", ""), "name": name, "email": email.lower(),
           "phone": phone, "cover_note": cover_note, "cv_path": cv_path, "cv_filename": cv_filename,
           "cv_size": cv_size, "status": "new", "created_at": now_iso()}
    await db.applications.insert_one(doc)
    return {"ok": True, "id": doc["id"]}


# ---------------- AI chatbot (streaming SSE) ----------------
def build_llm_chat(session_id: str, system_prompt: str):
    from emergentintegrations.llm.chat import LlmChat
    key = os.environ.get("EMERGENT_LLM_KEY")
    if not key:
        raise RuntimeError("EMERGENT_LLM_KEY not configured")
    model = os.environ.get("CHAT_MODEL", "gpt-5.4")
    return LlmChat(api_key=key, session_id=f"shinshutsu-web-{session_id}", system_message=system_prompt).with_model("openai", model)


@api_router.post("/chat/stream")
async def chat_stream(input: ChatIn):
    session_id = input.session_id or new_id()
    settings = await get_settings()
    if not settings.get("chatbot_enabled", True):
        raise HTTPException(status_code=503, detail="Chatbot is currently disabled")
    system_prompt = settings.get("chatbot_prompt") or DEFAULT_SYSTEM_PROMPT

    async def event_gen():
        yield f"data: {json.dumps({'type': 'session', 'session_id': session_id})}\n\n"
        await db.chat_messages.insert_one({"id": new_id(), "session_id": session_id, "role": "user",
                                           "content": input.message, "created_at": now_iso()})
        full = ""
        try:
            chat = build_llm_chat(session_id, system_prompt)
            from emergentintegrations.llm.chat import StreamDone, TextDelta, UserMessage
            async for ev in chat.stream_message(UserMessage(text=input.message)):
                if isinstance(ev, TextDelta):
                    full += ev.content
                    yield f"data: {json.dumps({'type': 'delta', 'content': ev.content})}\n\n"
                elif isinstance(ev, StreamDone):
                    break
            await db.chat_messages.insert_one({"id": new_id(), "session_id": session_id, "role": "assistant",
                                               "content": full, "created_at": now_iso()})
            yield f"data: {json.dumps({'type': 'done'})}\n\n"
        except Exception as exc:
            logging.getLogger(__name__).error("chat stream error: %s", exc)
            yield f"data: {json.dumps({'type': 'error', 'message': 'The assistant is momentarily unavailable. Please try again in a moment.'})}\n\n"

    return StreamingResponse(event_gen(), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})


# ---------------- client portal ----------------
@api_router.get("/portal/projects")
async def portal_projects(user: dict = Depends(get_current_user)):
    q = {**ALIVE} if user["role"] == "admin" else {"kind": "client_project", "client_email": user["email"].lower(), **ALIVE}
    items = await db.projects.find(q, {"_id": 0}).sort("created_at", DESCENDING).to_list(100)
    return items


# ---------------- admin ----------------
@api_router.get("/admin/stats")
async def admin_stats(user: dict = Depends(require_admin)):
    async def count(col, q=None):
        base = {**ALIVE}
        if q:
            base.update(q)
        return await db[col].count_documents(base)

    pipeline = [{"$match": ALIVE}, {"$group": {"_id": "$status", "n": {"$sum": 1}}}]
    enquiry_status = {r["_id"]: r["n"] async for r in db.enquiries.aggregate(pipeline)}
    return {
        "enquiries": await count("enquiries"), "enquiries_new": enquiry_status.get("new", 0),
        "subscribers": await count("subscribers"), "applications": await count("applications"),
        "services": await count("services"), "case_studies": await count("projects", {"kind": "case_study"}),
        "client_projects": await count("projects", {"kind": "client_project"}),
        "blogs": await count("blogs"), "jobs": await count("jobs", {"active": True}),
        "chat_messages": await count("chat_messages"),
    }


def make_crud(collection: str, model_cls, order_field: str = "created_at"):
    async def list_items(user: dict = Depends(require_admin)):
        return await db[collection].find({**ALIVE}, {"_id": 0}).sort(order_field, ASCENDING).to_list(500)

    async def create_item(input: model_cls, user: dict = Depends(require_admin)):
        doc = input.model_dump()
        if collection == "services":
            if await db.services.find_one({"slug": doc["slug"], **ALIVE}):
                raise HTTPException(status_code=400, detail="A service with this slug already exists")
        if collection == "blogs":
            if not doc.get("slug"):
                doc["slug"] = "".join(ch if ch.isalnum() else "-" for ch in doc["title"].lower())[:120].strip("-")
            if await db.blogs.find_one({"slug": doc["slug"], **ALIVE}):
                doc["slug"] = f"{doc['slug']}-{new_id()[:6]}"
        if collection == "projects" and doc.get("kind") == "case_study":
            if not doc.get("slug"):
                doc["slug"] = "".join(ch if ch.isalnum() else "-" for ch in doc["title"].lower())[:120].strip("-")
            if await db.projects.find_one({"slug": doc["slug"], "kind": "case_study", **ALIVE}):
                doc["slug"] = f"{doc['slug']}-{new_id()[:6]}"
        doc.update({"id": new_id(), "created_at": now_iso(), "is_deleted": False})
        await db[collection].insert_one(doc)
        return clean(doc)

    async def update_item(id: str, input: model_cls, user: dict = Depends(require_admin)):
        updates = input.model_dump()
        if collection == "blogs" and not updates.get("slug"):
            updates.pop("slug", None)
        result = await db[collection].find_one_and_update({"id": id, **ALIVE}, {"$set": updates}, return_document=True)
        if not result:
            raise HTTPException(status_code=404, detail="Not found")
        return clean(result)

    async def delete_item(id: str, user: dict = Depends(require_admin)):
        result = await db[collection].find_one_and_update(
            {"id": id, **ALIVE}, {"$set": {"is_deleted": True, "deleted_at": now_iso()}})
        if not result:
            raise HTTPException(status_code=404, detail="Not found")
        return {"ok": True}

    return list_items, create_item, update_item, delete_item


svc_list, svc_create, svc_update, svc_delete = make_crud("services", ServiceIn, "order")
proj_list, proj_create, proj_update, proj_delete = make_crud("projects", ProjectIn)
blog_list, blog_create, blog_update, blog_delete = make_crud("blogs", BlogIn)
job_list, job_create, job_update, job_delete = make_crud("jobs", JobIn, "title")

api_router.get("/admin/services")(svc_list)
api_router.post("/admin/services")(svc_create)
api_router.put("/admin/services/{id}")(svc_update)
api_router.delete("/admin/services/{id}")(svc_delete)

api_router.get("/admin/projects")(proj_list)
api_router.post("/admin/projects")(proj_create)
api_router.put("/admin/projects/{id}")(proj_update)
api_router.delete("/admin/projects/{id}")(proj_delete)

api_router.get("/admin/blogs")(blog_list)
api_router.post("/admin/blogs")(blog_create)
api_router.put("/admin/blogs/{id}")(blog_update)
api_router.delete("/admin/blogs/{id}")(blog_delete)

api_router.get("/admin/jobs")(job_list)
api_router.post("/admin/jobs")(job_create)
api_router.put("/admin/jobs/{id}")(job_update)
api_router.delete("/admin/jobs/{id}")(job_delete)


@api_router.get("/admin/enquiries")
async def admin_enquiries(user: dict = Depends(require_admin)):
    return await db.enquiries.find({}, {"_id": 0}).sort("created_at", DESCENDING).to_list(500)


@api_router.put("/admin/enquiries/{id}")
async def update_enquiry(id: str, input: StatusIn, user: dict = Depends(require_admin)):
    result = await db.enquiries.find_one_and_update({"id": id}, {"$set": {"status": input.status}}, return_document=True)
    if not result:
        raise HTTPException(status_code=404, detail="Not found")
    return clean(result)


@api_router.get("/admin/applications")
async def admin_applications(user: dict = Depends(require_admin)):
    items = await db.applications.find({}, {"_id": 0}).sort("created_at", DESCENDING).to_list(500)
    for a in items:
        a["has_cv"] = bool(a.get("cv_path"))
    return items


@api_router.get("/admin/applications/{id}/cv")
async def download_cv(id: str, user: dict = Depends(require_admin)):
    app_doc = await db.applications.find_one({"id": id})
    if not app_doc or not app_doc.get("cv_path"):
        raise HTTPException(status_code=404, detail="CV not found")
    path = app_doc["cv_path"]
    try:
        if path.startswith("local:"):
            data = (UPLOAD_DIR / path.split("local:", 1)[1]).read_bytes()
            content_type = "application/octet-stream"
        else:
            data, content_type = get_object(path)
    except Exception:
        raise HTTPException(status_code=404, detail="CV file is no longer available")
    filename = app_doc.get("cv_filename") or "cv"
    return Response(content=data, media_type=content_type,
                    headers={"Content-Disposition": f'attachment; filename="{filename}"'})


@api_router.get("/admin/subscribers")
async def admin_subscribers(user: dict = Depends(require_admin)):
    return await db.subscribers.find({}, {"_id": 0}).sort("created_at", DESCENDING).to_list(1000)


@api_router.get("/admin/chats")
async def admin_chats(user: dict = Depends(require_admin)):
    return await db.chat_messages.find({}, {"_id": 0}).sort("created_at", DESCENDING).to_list(200)


@api_router.get("/admin/settings")
async def admin_get_settings(user: dict = Depends(require_admin)):
    return await get_settings()


@api_router.put("/admin/settings")
async def admin_update_settings(input: SettingsIn, user: dict = Depends(require_admin)):
    await get_settings()
    await db.settings.update_one({"key": "site"}, {"$set": input.model_dump()})
    return await get_settings()


app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


# ---------------- seed data ----------------
SERVICES_SEED = json.loads((ROOT_DIR / "services.json").read_text(encoding="utf-8"))

CASE_STUDIES_SEED = [
    {"slug": "fieldops-fleet-service-app", "title": "FieldOps — Fleet & Field Service App", "kind": "case_study",
     "category": "App Development", "year": "2025",
     "description": "A cross-platform mobile app for a field service operation — job dispatch, route visibility and offline-first reporting for teams working in low-network zones.",
     "challenge": "The client's field teams worked across patchy-network zones. Paper job cards were slow, dispatch had no live visibility, and reports reached head office days late.",
     "solution": "We built an offline-first Flutter app with local job storage, background sync, map-based dispatch and push notifications — paired with a Node.js control dashboard for live fleet visibility.",
     "results": ["Faster dispatch with fewer missed visits", "Reliable reporting from low-network zones", "Smooth adoption after a single training round"],
     "tech": ["Flutter", "Node.js", "MongoDB", "Google Maps", "Push Notifications"],
     "image_url": "https://images.unsplash.com/photo-1753715613457-63127ec40824?crop=entropy&cs=srgb&fm=jpg&q=85"},
    {"slug": "ledgerline-b2b-crm-suite", "title": "LedgerLine — B2B CRM Suite", "kind": "case_study",
     "category": "CRM Development", "year": "2025",
     "description": "A custom CRM for a B2B trading business — multi-role pipelines, automated follow-ups and WhatsApp-integrated lead capture.",
     "challenge": "Leads lived across spreadsheets and WhatsApp threads. Follow-ups were missed, and managers had no single view of pipeline health across branches.",
     "solution": "We engineered a role-based CRM with pipeline stages, automated follow-up reminders, WhatsApp lead capture and a live manager dashboard — all migrated from legacy spreadsheets.",
     "results": ["Every lead tracked in one pipeline", "Automated follow-ups replaced manual reminders", "Managers get live branch-level visibility"],
     "tech": ["React", "Node.js", "PostgreSQL", "WhatsApp Business API"],
     "image_url": "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?crop=entropy&cs=srgb&fm=jpg&q=85"},
    {"slug": "sahayak-ai-support-assistant", "title": "Sahayak — AI Support Assistant", "kind": "case_study",
     "category": "Chatbot Creation", "year": "2026",
     "description": "An AI support assistant trained on the client's product documentation — answering customer queries on website chat and WhatsApp around the clock.",
     "challenge": "A small support team spent most of its day repeating the same product questions, and customers outside office hours waited until the next morning.",
     "solution": "We built a RAG-powered assistant grounded in the client's documentation, deployed on their website and WhatsApp, with confident handover to human agents for complex cases.",
     "results": ["Common questions answered instantly, 24/7", "Support team freed for complex cases", "Conversation analytics guide the help centre"],
     "tech": ["GPT-class LLM", "RAG", "WhatsApp Business API", "Node.js"],
     "image_url": "https://images.unsplash.com/photo-1579389083046-e3df9c2b3325?crop=entropy&cs=srgb&fm=jpg&q=85"},
]

BLOGS_SEED = [
    {"slug": "mobile-app-cost-practical-breakdown", "title": "What Does a Mobile App Really Cost? A Practical Breakdown",
     "category": "App Development", "read_time": "6 min read",
     "excerpt": "App budgets vary wildly because scope varies wildly. Here's how to think about cost before you ask for a quote.",
     "content": "Ask five agencies what an app costs and you'll get five different answers — not because someone is overcharging, but because the word 'app' hides enormous scope differences.\n\nThe biggest cost drivers are platform strategy (one platform or both), the number of user roles, offline requirements, integrations with payment or ERP systems, and design depth. A focused internal tool with three screens costs a fraction of a consumer marketplace with chat, payments and live tracking.\n\nOur advice to every client in Udaipur and beyond: start with the single workflow that saves the most time or earns the most revenue. Build that well, measure adoption, then grow the app in phases. Phased builds cost less upfront and de-risk the whole investment.\n\nWhen you request a quote from us, we map your idea into must-have, should-have and later-phase features — so the first release is tight, fast to ship and honest about budget.",
     "author": "Team Shinshutsu"},
    {"slug": "off-the-shelf-crm-fails-manufacturers", "title": "Why Off-the-Shelf CRMs Fail Growing Manufacturers",
     "category": "CRM Development", "read_time": "5 min read",
     "excerpt": "Generic CRMs assume a sales motion you don't have. Here's when a custom build starts to make sense.",
     "content": "Most CRM products are designed for software-style sales teams: pipelines, demos, subscriptions. Manufacturers and distributors in Rajasthan often sell through dealer networks, credit terms, repeat orders and site visits — a motion the generic pipeline doesn't map to.\n\nThe failure pattern is familiar: the team quietly stops updating the CRM, managers lose trust in the reports, and within a year the company is back to WhatsApp threads and spreadsheets — only now paying for software nobody uses.\n\nA custom CRM flips this. It models your actual vocabulary — dealers, orders, credit limits, dispatch — and automates the follow-ups your team already does manually. Adoption stops being a fight because the system matches the work.\n\nIf your team has outgrown its spreadsheet, the question isn't 'which CRM do we buy' — it's 'what does our sales process actually look like'. Answer that first, and the build becomes straightforward.",
     "author": "Team Shinshutsu"},
    {"slug": "chatbots-for-small-business-where-ai-helps", "title": "Chatbots for Small Business: Where AI Actually Helps",
     "category": "Chatbot Creation", "read_time": "5 min read",
     "excerpt": "Forget the hype. Here are the four jobs an AI chatbot does reliably for a small team today.",
     "content": "AI chatbots earned a bad reputation in the keyword-menu era — and a new one in the hype era. Cut through both and four jobs stand out where a well-built assistant genuinely pays for itself.\n\nFirst, answering the repeated questions: pricing process, service areas, documentation. Second, lead qualification: asking the two or three questions that separate a browser from a buyer, then routing the buyer to a human. Third, after-hours availability — customers message at night; the assistant answers instantly and books the conversation for the morning. Fourth, internal help: a bot grounded in your SOPs and product docs often helps your own team faster than a shared drive.\n\nThe difference between those outcomes and a frustrating bot is grounding. A chatbot trained on your real documents — with a clear handover to humans — stays useful. One guessing from a generic model does not. That grounding-first approach is exactly how we build every chatbot we ship.",
     "author": "Team Shinshutsu"},
]

JOBS_SEED = [
    {"title": "Full-Stack Developer", "department": "Engineering", "location": f"{OFFICE_LOCATION} (On-site)", "job_type": "Full-time",
     "description": "Build web platforms and custom software end to end — React frontends, Node.js/Python APIs and MongoDB/PostgreSQL data layers. You'll own features from design review to deployment for clients across industries.",
     "requirements": ["2+ years with React and Node.js or Python", "Solid SQL or MongoDB fundamentals", "Comfort with Git, REST APIs and cloud deploys", "Clear written and spoken English"]},
    {"title": "Flutter Developer", "department": "Engineering", "location": f"{OFFICE_LOCATION} (On-site)", "job_type": "Full-time",
     "description": "Craft cross-platform mobile experiences — from offline-first architecture to store releases. You'll work directly with our design and backend team on client products used in the field every day.",
     "requirements": ["1.5+ years shipping Flutter apps", "Understanding of state management and native integrations", "Experience with Firebase or custom REST backends", "An eye for motion and detail on mobile"]},
    {"title": "Business Development Executive", "department": "Sales", "location": f"{OFFICE_LOCATION} (On-site)", "job_type": "Full-time",
     "description": "Own the first conversation with businesses exploring app, web, CRM and AI chatbot projects. Discover requirements, scope with our tech leads and guide clients to a confident proposal.",
     "requirements": ["Strong English communication (written and spoken)", "1+ years in IT or services sales preferred", "Comfort presenting solutions over calls and in person", "Curiosity about technology — you don't need to code"]},
]


async def seed_all():
    logger.info("Seeding database...")
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@example.com")
    admin_password = os.environ["ADMIN_PASSWORD"]
    if not await db.users.find_one({"email": admin_email}):
        await db.users.insert_one({"id": new_id(), "email": admin_email, "password_hash": hash_password(admin_password),
                                   "name": "Administrator", "role": "admin", "company": "", "created_at": now_iso()})
        logger.info("Admin user seeded: %s", admin_email)
    if not await db.services.find_one({}):
        for s in SERVICES_SEED:
            await db.services.insert_one({**s, "active": True, "id": new_id(), "created_at": now_iso()})
    if os.getenv("LOAD_DEMO_CONTENT") == "1" and not await db.projects.find_one({"kind": "case_study"}):
        for p in CASE_STUDIES_SEED:
            await db.projects.insert_one({**p, "id": new_id(), "created_at": now_iso()})
    if os.getenv("LOAD_DEMO_CONTENT") == "1" and not await db.projects.find_one({"kind": "client_project"}):
        await db.projects.insert_one({
            "id": new_id(), "kind": "client_project", "client_email": "client@demo.com",
            "title": "Loyalty & Rewards App", "category": "App Development", "status": "In Progress", "progress": 55,
            "description": "A customer loyalty app for repeat purchases — points, referral codes and store notifications.",
            "milestones": [{"title": "Discovery & wireframes", "status": "done", "due": ""},
                           {"title": "UI design system", "status": "done", "due": ""},
                           {"title": "App development sprints", "status": "active", "due": ""},
                           {"title": "Testing & store launch", "status": "pending", "due": ""}],
            "updates": [{"date": now_iso()[:10], "text": "Design system approved by your team."},
                        {"date": now_iso()[:10], "text": "Sprint build underway — rewards engine in progress."}],
            "tech": ["Flutter", "Node.js"], "created_at": now_iso()})
    if not await db.blogs.find_one({}):
        for b in BLOGS_SEED:
            await db.blogs.insert_one({**b, "id": new_id(), "created_at": now_iso()})
    if os.getenv("LOAD_DEMO_CONTENT") == "1" and not await db.jobs.find_one({}):
        for j in JOBS_SEED:
            await db.jobs.insert_one({**j, "active": True, "id": new_id(), "created_at": now_iso()})
    await get_settings()
    logger.info("Seed complete.")


@app.on_event("startup")
async def startup():
    await ensure_indexes()
    await seed_all()
    if not os.environ.get("EMERGENT_LLM_KEY"):
        return
    try:
        init_storage()
        logger.info("Object storage initialised")
    except Exception as exc:
        logger.error("Object storage init failed (CVs will be stored locally): %s", exc)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
