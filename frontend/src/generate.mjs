// Build crawlable documents for both the portable preview and the Vite / API version.
import { writeFileSync as save, mkdirSync, cpSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { services } from './services.mjs';
import { header, footer, esc, email, office, address } from './ui.mjs';
import { home, listing, servicePage, about, portfolio, blog, blogData, article, careers } from './pages.mjs';
import { addTeamSchema } from './team.mjs';
import { product } from './product.mjs';
import { contact, client, privacy } from './contact.mjs';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const origin=new URL(process.env.SITE_URL||'https://shinshutsuinnovations.com/');
if(!/^https?:$/.test(origin.protocol)||origin.search||origin.hash) throw Error('SITE_URL must be a public HTTP(S) base URL');
if(!origin.pathname.endsWith('/'))origin.pathname+='/';
const abs=p=>new URL(p==='index.html'?'':p,origin).href;
const brand='Shinshutsu Innovations';
const org={ '@type':'Organization','@id':abs('#organisation'),name:brand,legalName:brand+' Private Limited',url:abs(''),logo:abs('media/logo.png'),email,telephone:['+918741873143','+919166337117'],address:{'@type':'PostalAddress',...office}};
// Keep the optional API's initial service catalogue in step with the generated site.
// Existing MongoDB collections are never overwritten by this generator.
if (existsSync('../backend/server.py')) {
 save('../backend/office.json',JSON.stringify({...office,address},null,2)+'\n');
 const slugs=['app-development','website-development','crm-development','software-development','chatbot-creation','e-commerce-development','api-integration','business-dashboards'];
 const symbols=['Smartphone','Globe','Network','Code2','Bot','ShoppingBag','Workflow','ChartColumn'];
 const seed=services.map(s=>({
   slug:slugs[s.id],title:s.name,icon:symbols[s.id],order:s.id+1,
   tagline:s.summary,description:s.intro,features:s.offer.map(([title])=>title),
   tech:s.tech,image_url:'/media/'+s.photo+'.webp'
 }));
 save('../backend/services.json',JSON.stringify(seed,null,2)+'\n');
}
const pages=[
 ['index','Software Development Company in Udaipur','Explore mobile app and website development, custom CRM software, AI chatbots and business automation from Shinshutsu Innovations in Udaipur, Rajasthan.',home,'studio'],
 ['services','Web, App, CRM & AI Services','Compare eight software services, from e-commerce and mobile apps to custom CRM systems, API integrations, AI assistants and reporting dashboards.',listing,'planning'],
 ...services.map(s=>[s.url.slice(0,-5),s.name,s.summary+' Talk to our Udaipur team.',servicePage(s),s.photo,{'@type':'Service',name:s.name,serviceType:s.name,description:s.summary,provider:{'@id':org['@id']},url:abs(s.url)}]),
 ['products','Pangwyn Event Discovery & Management App','Explore the Pangwyn event app with real screen previews. Find local events, browse the map, manage guest requests and discover tools for event organisers.',product,'pangwyn-screen',{'@type':'SoftwareApplication',name:'Pangwyn',url:'https://pangwyn.com/',applicationCategory:'LifestyleApplication',operatingSystem:'Android',description:'A mobile app for discovering nearby events and managing guest requests.',screenshot:['screen','map','requests','profile'].map(k=>abs('media/pangwyn-'+k+'.webp'))}],
 ['about','About Us & Our Team in Udaipur','Meet the team behind Shinshutsu Innovations and Pangwyn. Learn how our Udaipur software company designs and builds apps, websites and business systems.',about,'prototype'],
 ['portfolio','Product Portfolio & Design Studies','Explore Pangwyn and three project concepts for field service, B2B sales and customer support from the Shinshutsu Innovations team.',portfolio,'community'],
 ['blogs','App, CRM & AI Development Guides','Plan an app budget, evaluate the case for a custom CRM and decide which support questions a chatbot should handle with these short software guides.',blog,'prototype'],
 ...blogData.map(d=>[d[1],d[0],d[3],article(d),services[d[2]].photo,{'@type':'Article',headline:d[0],description:d[3],author:{'@id':org['@id']},image:abs('media/'+services[d[2]].photo+'.webp')}]),
 ['careers','Software Careers in Udaipur','Contact the Shinshutsu Innovations team about opportunities in engineering, product design and business development in Udaipur, Rajasthan.',careers,'discussion'],
 ['contact','Contact Us & Request a Software Quote','Contact Shinshutsu Innovations at '+address+', or request a quote for an app, website or CRM.',contact,'meeting'],
 ['privacy','Website Privacy Information','Learn how project enquiries, newsletter requests and links to external services work on the Shinshutsu Innovations website.',privacy,'studio'],
 ['client','Client Portal','Get access to your Shinshutsu Innovations project or contact the team for help with milestones and project updates.',client,'studio']
];
const indexed=pages.filter(([id])=>id!=='client');
const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+indexed.map(([id])=>'  <url><loc>'+esc(abs(id+'.html'))+'</loc></url>').join('\n')+'\n</urlset>\n';
save('public/sitemap.xml',sitemap);
save('public/robots.txt','User-agent: *\nAllow: /\nSitemap: '+abs('sitemap.xml')+'\n');
mkdirSync('../preview',{recursive:true});
cpSync('public','../preview',{recursive:true});
for(const [id,name,desc,content,img,entity] of pages){
 const file=id+'.html', url=abs(file),title=name+' | '+brand;
 const path=id.startsWith('service-')?[['Services','services.html']]:entity?.['@type']==='Article'?[['Blog','blogs.html']]:[];
 const crumb={'@type':'BreadcrumbList',itemListElement:[['Home','index.html'],...path,[name,file]].map(([text,href],i)=>({'@type':'ListItem',position:i+1,name:text,item:abs(href)}))};
 const graph=[org,{'@type':'WebSite',name:brand,url:abs(''),'@id':abs('#website'),publisher:{'@id':org['@id']}},{'@type':id==='contact'?'ContactPage':id==='about'?'AboutPage':'WebPage',url,name:title,description:desc,isPartOf:{'@id':abs('#website')}},...(id==='index'?[]:[crumb]),...(entity?[entity]:[])];
 if(id==='about') addTeamSchema(graph,abs);
 for(const api of [true,false]){
  const html=`<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="${id==='client'?'noindex,follow':'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${esc(url)}">
<meta name="theme-color" content="#07242c">
<meta property="og:site_name" content="${brand}">
<meta property="og:type" content="${entity?.['@type']==='Article'?'article':'website'}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(abs('media/'+img+'.webp'))}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="favicon.svg">
<link rel="preload" href="dm-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="theme.css">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')}</script>
</head>
<body data-page="${id}" data-mode="${api?'api':'email'}">
${header(file)}
<main id="main">${typeof content==='function'?content(api):content}</main>
${footer(api)}
<script defer src="ui.js"></script>
${api?'<script type="module" src="/src/main.jsx"></script>':''}
</body></html>\n`;
  save(api?file:'../preview/'+file,api?html.replaceAll(/(src|href)="(media\/|favicon\.svg|dm-sans\.woff2|theme\.css|ui\.js)/g,'$1="/$2').replaceAll(/([",] )?media\/([a-z-]+.webp) (960|1920)w/g,'$1/media/$2 $3w'):html);
 }
}
console.log('Generated '+pages.length+' pages for '+origin.href);

