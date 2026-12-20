import { services } from './services.mjs';
export const email = "hr@shinshutsuinnovations.com";
export const office = {
  streetAddress:'Office No. 133, Ostwal Plaza-2, Sunderwas',
  addressLocality:'Udaipur', addressRegion:'Rajasthan', postalCode:'313001', addressCountry:'IN'
};
export const address = [office.streetAddress, office.addressLocality, office.addressRegion+' '+office.postalCode, 'India'].join(', ');
export const esc = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const paths={
 phone:'M7 2.5h10a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2ZM11 18.5h2',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-5 5-5 15 0 20 5-5 5-15 0-20Z',
 users:'M15 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M12 7.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM22 20v-2a4 4 0 0 0-3.5-4M16 4a3.5 3.5 0 0 1 0 7',
 user:'M20 21v-2a5 5 0 0 0-5-5H9a5 5 0 0 0-5 5v2M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
 code:'m7 6-6 6 6 6m10-12 6 6-6 6M14.5 3 9.5 21',
 chat:'M21 11a9 9 0 0 1-12.6 8.24L3 21l1.6-5A9 9 0 1 1 21 11ZM8 11h.01M12 11h.01M16 11h.01',
 bag:'M4 7h16l1 14H3L4 7Zm5 2V6a3 3 0 0 1 6 0v3',
 network:'M3 3h7v6H3zM14 15h7v6h-7zM6.5 9v7a2 2 0 0 0 2 2H14M17 5v5M14.5 7.5h5',
 chart:'M3 3v18h18M8 16v-5m5 5V6m5 10V9',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 menu:'M2 6h20M2 12h20M2 18h20',close:'M5 5l14 14M5 19 19 5',down:'m6 9 6 6 6-6',
 check:'m4 12 5 5 11-11',plus:'M4 12h16M12 4v16',mail:'M2 5h20v14H2zM2 5l10 8L22 5',
 expand:'M9 3H3v6M15 3h6v6M3 15v6h6m12-6v6h-6',
 map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 calendar:'M3 5h18v16H3zM7 2v6m10-6v6M3 11h18M7 16h3',
 layers:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM16 8l-2.5 5.5L8 16l2.5-5.5z',
 design:'M16 4l4 4M3 21l5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L4 16z',
 rocket:'M9 15l-3-3C8 6 14 2 22 2c0 8-4 14-10 16ZM6 12H2l3-5 5-1m2 12v4l5-3 1-5M7 17l-4 4m13-13h.1',
 play:'M9 5l10 7-10 7Z',pause:'M9 5v14m6-14v14',copy:'M9 9h12v12H9zM5 15H3V3h12v2'
};
export const icon=k=>`<svg class="ic" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`;
export const link=(url,t,style='btn')=>`<a class="${style}" href="${esc(url)}">${t}</a>`;
export const label=t=>`<div class="eyebrow">${t}</div>`;
export const photo=(file,alt='',style='',high=false)=>`<img class="${style}" src="media/${file}.webp" alt="${esc(alt)}" ${high?'fetchpriority="high"':'loading="lazy"'} decoding="async">`;
export const logo='<img src="media/logo.png" alt="Shinshutsu Innovations" width="1227" height="615">';
export const emailLink=link('mailto:'+email,email,'text-link');
export function header(file){
 const nav=(url,t)=>`<a href="${url}" ${file===url?'aria-current="page"':''}>${t}</a>`;
 return `<a href="#main" class="skip">Skip to content</a>
 <header class="mast"><div class="wrap nav">
 ${link('index.html',logo,'brand')}
 <nav id="primary" aria-label="Main">
 ${nav('index.html','Home')}${nav('about.html','About')}
 <div class="services-nav ${file.startsWith('service')?'here':''}">${nav('services.html','Services')}
 <button class="show-services" aria-label="Service menu" aria-expanded="false" aria-controls="dropdown">${icon('down')}</button>
 <div id="dropdown" hidden>${services.map(s=>nav(s.url,icon(s.icon)+s.short)).join('')}${nav('services.html','All services')}</div></div>
 ${nav('products.html','Products')}${nav('portfolio.html','Portfolio')}${nav('blogs.html','Blog')}${nav('careers.html','Careers')}${nav('contact.html','Contact')}
 </nav>
 <div class="nav-end">${link('client.html',icon('user')+'Client portal','client-link')}${link('contact.html','Start a project','btn nav-btn')}
 <button class="hamburger" type="button" aria-expanded="false" aria-controls="primary" aria-label="Menu">${icon('menu')}${icon('close')}</button></div>
 </div></header>`;
}
export function footer(api){
 return `<footer><div class="wrap">
 <div class="footer-grid">
 <div class="footer-info"><a href="index.html" class="brand">${logo}</a><p>${address}</p>${emailLink}<div class="phones">${link('tel:+918741873143','+91 87418 73143','')}${link('tel:+919166337117','+91 91663 37117','')}</div></div>
 <div><h3>Services</h3>${services.map(s=>link(s.url,s.short,'')).join('')}</div>
 <div><h3>Company</h3>${[['about','About us'],['team','Our team'],['products','Pangwyn'],['portfolio','Portfolio'],['blogs','Blog'],['careers','Careers'],['contact','Contact'],['client','Client portal']].map(([l,n])=>link(l==='team'?'about.html#team':l+'.html',n,'')).join('')}</div>
 <div><h3>Studio updates</h3><p>Request our newsletter for product news and development guides.</p>
 ${api?'<div id="newsletter"></div>':link('mailto:'+email+'?subject=Newsletter%20subscription&body=Please%20subscribe%20me%20to%20Shinshutsu%20updates.',icon('mail')+'Subscribe by email','btn line')}
 </div></div>
 <div class="copyright"><span>© 2026 Shinshutsu Innovations Private Limited</span>${link('privacy.html','Privacy','')}</div>
 </div></footer>`;
}
export function banner(kicker,title,body,img,button='',alt=''){
 return `<section class="banner"><div class="wrap split"><div>${label(kicker)}<h1>${title}</h1><p>${body}</p>${button}</div>${photo(img,alt,'banner-img',true)}</div></section>`;
}
export function cards(list){
 return `<div class="card-grid">${list.map(s=>`<article class="service-card rise" data-topic="${s.id}"><a href="${s.url}">
 <div class="card-image">${photo(s.photo,s.alt)}<span>${icon(s.icon)}</span></div>
 <div class="card-copy"><h3>${s.name}</h3><p>${s.summary}</p><span class="text-link">Explore service</span></div>
 </a></article>`).join('')}</div>`;
}
export function faqs(list,title='Common questions'){
 return `<section class="section wrap faq"><h2>${title}</h2><div>${list.map(([q,a])=>`<details><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('')}</div></section>`;
}
export function cta(url='contact.html',title='What are you looking to build?',btn='Start a project'){
 return `<section class="contact-strip"><div class="wrap flex"><h2>${title}</h2>${link(url,btn,'btn ink')}</div></section>`;
}
export const process=`<section class="section wrap">${label('Our process')}<h2>From first brief to launch</h2><div class="steps">
 ${[['compass','Discovery','Walk us through a real task. Together we identify the users, constraints and first release.'],['design','Design','Try a prototype on your own device and flag any steps that slow you down.'],['code','Development','Review working features in stages, with time to adjust before the next build.'],['rocket','Launch','Test key journeys, prepare the handover and agree on support once the product is live.']].map(([i,t,b])=>`<article class="rise">${icon(i)}<h3>${t}</h3><p>${b}</p></article>`).join('')}</div></section>`;

