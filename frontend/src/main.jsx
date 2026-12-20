import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';

// Only the API edition loads React. Marketing copy and links are pre-rendered.
async function api(path,body){
  const res=await fetch('/api/'+path,{
    credentials:'same-origin',
    ...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})
  });
  if(res.status===401) throw Error('Check your email and password or sign in again.');
  if(res.status===429) throw Error('Too many attempts. Please try later.');
  if(!res.ok || !res.headers.get('content-type')?.includes('application/json')) throw Error('Service unavailable. Email hr@shinshutsuinnovations.com for help.');
  return res.json();
}
const message=e=>e instanceof TypeError?'Unable to connect. Please check your connection.':e.message;
const enquiry=document.getElementById('enquiry');
enquiry?.addEventListener('submit',async event=>{
  event.preventDefault();
  const button=enquiry.querySelector('button'),out=enquiry.querySelector('output');
  button.disabled=true;
  out.textContent='Sending…';
  try{
    await api('enquiries',Object.fromEntries(new FormData(enquiry)));
    out.textContent='Thank you. We received your project enquiry.';
    enquiry.reset();
  }catch(e){out.textContent=message(e)}
  finally {button.disabled=false}
});
function Newsletter(){
  const [status,setStatus]=useState('');
  async function send(e){
    e.preventDefault();
    const form=e.currentTarget;
    setStatus('Sending…');
    try{
      await api('newsletter',{email:form.elements.email.value});
      setStatus('You are subscribed.');form.reset();
    }catch(err){setStatus(message(err))}
  }
  return <form onSubmit={send}><label>Email address<input name="email" type="email" required autoComplete="email"/></label>
    <button className="btn ink" disabled={status==='Sending…'}>Subscribe</button><output role="status">{status}</output></form>;
}
function Account(){
  const [user,setUser]=useState(null),[status,setStatus]=useState(''),[data,setData]=useState(null);
  async function login(e){
    e.preventDefault();setStatus('Signing in…');
    try{
      const result=await api('auth/login',Object.fromEntries(new FormData(e.currentTarget)));
      setUser(result);
      setData(await api(result.role==='admin'?'admin/stats':'portal/projects'));
      setStatus('');
    }catch(err){setStatus(message(err))}
  }
  async function logout(){
    try{await api('auth/logout',{});setUser(null);setData(null);setStatus('Signed out.')}
    catch(err){setStatus(message(err))}
  }
  return user?<><h2>Welcome, {user.name}</h2><output role="status">{status}</output>
  {data&& (user.role==='admin'?<dl>{Object.entries(data).filter(([,v])=>typeof v==='number').map(([key,v])=><React.Fragment key={key}><dt>{key.replaceAll('_',' ')}</dt><dd>{v}</dd></React.Fragment>)}</dl>:
    data.length?data.map(project=><article key={project.id}><h3>{project.title}</h3><p>{project.description}</p>
    <strong>{project.status} · {project.progress||0}%</strong><ul>{(project.milestones||[]).map((m,i)=><li key={i}>{m.title} — {m.status}</li>)}</ul></article>):<p>No projects are linked to this account yet.</p>)}
  <button className="btn ink" onClick={logout}>Sign out</button></>:<form onSubmit={login}>
  <label>Email address<input name="email" autoComplete="username" type="email" required/></label>
  <label>Password<input name="password" autoComplete="current-password" type="password" required/></label>
  <button className="btn ink" disabled={status==='Signing in…'}>Sign in</button>
  <output role="status">{status}</output><a className="text-link" href="contact.html?service=portal">Request portal access</a></form>;
}
for(const [id,component] of [['newsletter',<Newsletter/>],['account',<Account/>]]){
  const el=document.getElementById(id);
  if(el)createRoot(el).render(component);
}

