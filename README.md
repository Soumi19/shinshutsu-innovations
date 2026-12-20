# Shinshutsu Innovations

ZIP ফাইলটি extract করে preview ফোল্ডারের index.html খুলুন। Pangwyn দেখতে products.html এবং সার্ভিস দেখতে services.html খুলুন। এই সংস্করণে ফর্ম থেকে ইমেল ড্রাফট তৈরি হয়। পাঠানোর আগে নিজের ইমেল অ্যাপে সেটি দেখে নিন।

## Open the site

Open `preview/index.html` in a browser. The full static website is inside `preview`. Keep all its folders and files together. Photos, app screenshots, fonts, styles and scripts are local. External destinations such as Pangwyn and Google Maps require a network connection.

The static enquiry form prepares a draft. The visitor completes delivery in their mail app or copies the draft into webmail. The static portal page lets existing clients request access. The React version uses FastAPI for enquiries, newsletter subscriptions and sign-in.

## Meet Our Team

Open preview/about.html or use the Our team link in the footer. The four portraits in the About section belong to the supplied profiles. Edit frontend/src/team.mjs to update names, titles, role descriptions or portraits. Keep the matching WebP files in frontend/public/media and rerun the generator.

## Office details

The shared office address and map search are configured in frontend/src/ui.mjs. The generator supplies the same address to the website, search metadata and backend/office.json. The public contact page links to a Google Maps search for the complete address. The four profile descriptions are shared between the About page and its structured data.

## Content and deployment

- The home page features a manual service carousel. Select a service, use the left and right keys when a tab has focus or swipe across the image.
- The service directory links to eight pages. The original service URLs are preserved. Choose a quote from a service page to preselect that service in the form.
- Pangwyn uses the supplied product imagery. The app tour supports switching screens, swiping, enlarged previews and Escape to close.
- The portfolio keeps the three sample concepts distinct from the featured product. The public careers page invites candidates to check for openings.
- Stock photography is illustrative. See PHOTO-SOURCES.md for the source links.

### Confirm before going public

The default SEO base is https://shinshutsuinnovations.com/ inferred from the supplied contact email. Confirm the actual public origin, control of the domain and availability of the contact mailbox before using it. Confirm the service scope, product links, contact information and privacy text with the business. The private preview does not change the public domain.

To change the SEO base, run the following from the frontend directory with Node.js 20.19+ or 22.12+. Use the actual site URL including any subfolder and the trailing slash.

```bash
SITE_URL="https://example.com/" node src/generate.mjs
```

This regenerates both sets of HTML, robots.txt, sitemap.xml, canonical and social links, and structured data. The sitemap contains 20 public pages. The client page uses noindex. For simple static hosting, upload the **contents of preview** to the website root. Only deploy the public website files.

### Edit the source

- frontend/src/services.mjs holds the service descriptions, feature lists, examples, technologies and FAQs.
- frontend/src/pages.mjs holds the home, company, portfolio, blog and careers content.
- frontend/src/product.mjs holds the Pangwyn page and screen tour.
- frontend/src/contact.mjs and ui.mjs contain contact information and shared templates.
- frontend/src/generate.mjs builds page HTML, metadata and initial backend service records.
- frontend/public/theme.css and ui.js control layout, transitions, navigation, filters, touch and email drafts.
- frontend/src/main.jsx contains the optional API interactions and React account components.

Run the generator after source edits. It replaces generated HTML files. For domain-specific output, set SITE_URL for every generation and build.

## React and FastAPI edition

For local development, start MongoDB and use Python 3.11 or 3.12 in a separate terminal.

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cp .env.example .env
```

Set a unique ADMIN_EMAIL, ADMIN_PASSWORD, DB_NAME and JWT_SECRET in the local .env file. Generate a fresh secret with `python -c "import secrets; print(secrets.token_hex(32))"`. Keep .env private. The local settings expect MongoDB at 127.0.0.1 on port 27017.

```bash
python -m uvicorn server:app --host 127.0.0.1 --port 8000
```

From a second terminal in the main project folder, run the following.

```bash
cd frontend
npm ci
npm run dev
```

Open http://127.0.0.1:5173/ for the React edition. For a production build use `SITE_URL="https://example.com/" npm run build` with the confirmed URL. Serve frontend/dist at the web root and route /api to the running FastAPI service. Configure HTTPS, set LOCAL_DEV=0 and use the precise site origin for CORS_ORIGINS. Protect administrative access and review the backend settings before production.

Initial data is loaded only into empty collections. The generator updates backend/services.json without changing existing MongoDB records. LOAD_DEMO_CONTENT=0 keeps sample job, project and case-study records out of new databases. Only set it to 1 in an isolated demo database. The public pages come from the generator. Editing the database does not regenerate them.

The API stores enquiry and subscription records. Outbound email, third-party chat services and external file storage have separate setup requirements. No live mailbox or production database is configured in this package.

## Verification

The Vite production build was checked. Local links, asset references, unique titles and descriptions, structured data syntax and sitemap entries were checked for the portable and built editions. The API routes were exercised in a test process with an in-memory MongoDB substitute. Real delivery, production MongoDB, live account credentials and search engine indexing were outside the test.
