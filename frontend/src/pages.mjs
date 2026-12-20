import { aboutIntro, teamSection } from './team.mjs';
import { services as items } from './services.mjs';
import { label, icon, link, photo, cards, banner, faqs, cta, process, email, emailLink, address } from './ui.mjs';
const slides=[
 ['code','Custom software','studio','Software development in Udaipur, India','Custom software,','built around you.','Shinshutsu Innovations builds mobile apps, websites, CRM systems and AI chatbots for growing businesses.','services.html','Explore services'],
 ['phone','Mobile & web','mobile-app','Mobile and web development','One experience,','across devices.','Bring your service to the screens your customers use. We design responsive websites and build mobile apps for iOS and Android.','service-0.html','Explore mobile apps'],
 ['users','CRM & automation','development','CRM and automation','Every lead has','a next step.','Connect web enquiries, quotations and customer conversations. Give each sales rep a clear view of who to contact next.','service-2.html','Explore CRM'],
 ['chat','AI chatbots','infrastructure','AI chatbot development','Helpful answers,','day and night.','Give customers answers from your product guides on your website and WhatsApp. Route the questions that need a person to your team.','service-4.html','Explore AI chatbots']
];
export const home=`
<section class="hero" aria-label="Development services" aria-roledescription="carousel">
<div class="hero-scenes">${slides.map((s,i)=>`<div class="scene ${i===0?'current':''}" aria-hidden="true"><img src="media/${s[2]}.webp" srcset="media/${s[2]}-sm.webp 960w, media/${s[2]}.webp 1920w" sizes="100vw" alt="" fetchpriority="${i===0?'high':'low'}"></div>`).join('')}</div>
<div class="wrap hero-inner">
<div class="panels" aria-live="polite">
${slides.map((s,i)=>`<div class="hero-panel" id="slide-${i}" ${i?'hidden':''}>
${label(s[3])}<${i?'h2':'h1'} class="headline">${s[4]}<br><span>${s[5]}</span></${i?'h2':'h1'}>
<p>${s[6]}</p><div class="actions">${link(s[7],s[8],'btn bright')}${link('portfolio.html',icon('grid')+'View our work','btn line')}</div></div>`).join('')}
</div>
<div class="slide-rail" role="group" aria-label="Choose a service">
${slides.map((s,i)=>`<button class="slide-link" aria-controls="slide-${i}" aria-pressed="${!i}">${icon(s[0])}<span>${s[1]}</span></button>`).join('')}
</div></div></section>
<section class="section wrap" id="capabilities">
<div class="section-heading"><div>${label('Our services')}<h2>What we build</h2></div>${link('services.html','View all services','btn outline')}</div>
${cards([0,1,2,3,4,5].map(i=>items[i]))}</section>
${productSpotlight()}
${process}
${faqs([['How do I choose between an app and a website?','Start with how often people return. A website works well for search, product information and occasional bookings. A mobile app becomes useful for repeat tasks, push alerts, camera access or offline work.'],['Can you connect our existing business tools?','We can review your CRM, order records and spreadsheets, then identify which updates can run through APIs and which still need staff approval.'],['What does a project quote include?','We break the project into user journeys, screens, integrations, testing and release work. Sharing a sample form or a sketch helps us estimate what belongs in the first version.']],'Before we start')}
${cta()}`;
function productSpotlight(){
 return `<section class="product-spot"><div class="wrap split"><div>${label('Our product')}<h2>Meet Pangwyn</h2><p>Find a local workshop, join a meetup or host an event of your own. Pangwyn brings event discovery and guest management into one app.</p>${link('products.html','Explore Pangwyn','btn bright')}</div><div class="spot-art">${photo('community','','spot-bg')}${photo('pangwyn-screen','Pangwyn event feed','device')}</div></div></section>`;
}
export const listing=`
${banner('Our services','Software development services','From a first mobile app to connecting a CRM with your order system, choose the business problem you want to solve.','planning',link('#catalogue','Browse services','btn bright'),'A team mapping a product plan on a whiteboard')}
<section class="wrap section" id="catalogue">${label('Service directory')}<h2>Find the right service</h2>
<div class="filters" role="group" aria-label="Filter services">${[['All services','all'],['Web & mobile','0,1,5'],['Business operations','2,3,7'],['AI & automation','4,6']].map(([t,v],i)=>`<button data-filter="${v}" aria-pressed="${i===0}">${t}</button>`).join('')}</div><div class="sr-only" aria-live="polite" id="result-count"></div>${cards(items)}</section>
<section class="pale">${process}</section>${cta()}`;
export function servicePage(s){
 const url='contact.html?service='+s.id;
 return `
 ${banner(link('services.html','All services','crumb'),s.name,s.intro, s.photo,link(url,'Request a quote','btn bright'),s.alt)}
 <section class="section wrap">${label('Project scope')}<h2>What we can deliver</h2>
 <div class="pillars">${s.offer.map(([t,b])=>`<article class="rise">${icon('check')}<h3>${t}</h3><p>${b}</p></article>`).join('')}</div>
 <div class="tools"><strong>Technology options</strong>${s.tech.map(t=>`<span>${t}</span>`).join('')}</div></section>
 <section class="pale"><div class="wrap section split example">${photo(['prototype','planning','discussion','programmer','meeting','website','development','crm'][s.id],'','wide rise')}<div>${label('Example workflow')}<h2>${s.use}</h2><p>${s.example}</p>${link(url,'Discuss a similar project','text-link')}</div></div></section>
 ${faqs(s.faq)}<section class="wrap related"><h2>Related services</h2><div>${s.related.map(n=>link(items[n].url,icon(items[n].icon)+items[n].name,'related-link')).join('')}</div></section>
 ${cta(url,'Have a project in mind?','Request a quote')}`;
}
export const about=`
${aboutIntro}
${teamSection}
<section class="section wrap split example">${photo('prototype','A mobile screen being sketched on paper','wide rise')}<div>${label('How we work')}<h2>Start with a task people do every day.</h2><p>A customer wants to book an appointment. A sales rep needs to follow up on a quote. A host has to approve a guest list. Each task gives us a starting point for the software.</p><p>We map the steps with your team, test the design and develop the first useful version. For a look at that approach in an event app, explore Pangwyn.</p>${link('products.html','See Pangwyn','text-link')}</div></section>
<section class="pale">${process}</section>${cta()}`;
export const portfolio=`
<section class="section wrap intro">${label('Portfolio')}<h1>Product work and concepts</h1><p>Explore Pangwyn through its app screens, then see how mobile, sales and support tools could work in other businesses.</p></section>
${productSpotlight()}
<section class="section wrap">${label('Design studies')}<h2>Project concepts</h2><p class="lead">These three examples illustrate possible builds. They are concept studies, with no client results attached.</p>
<div class="card-grid">${[
 ['FieldOps','Mobile field service','Technicians download a route, complete checklists offline and sync visit reports when they reconnect. A dispatcher can review completed jobs.','prototype',0],
 ['LedgerLine','B2B sales CRM','A sales rep prepares a dealer quotation, requests a discount approval and sees which orders are due for a follow-up across branches.','analytics',2],
 ['Sahayak','AI support assistant','Customers ask product questions in chat. The assistant finds a relevant guide or passes the conversation and product reference to a support agent.','chatbot',4]
].map(([name,title,txt,img,n])=>`<article class="service-card rise"><a href="${items[n].url}"><div class="card-image">${photo(img)}</div><div class="card-copy">${label(title)}<h3>${name}</h3><p>${txt}</p><span class="text-link">${items[n].name}</span></div></a></article>`).join('')}</div></section>${cta()}`;
export const careers=`
${banner('Careers','Work with Shinshutsu','Interested in software engineering, product design or business development in Udaipur? Contact our team to check which roles are currently open.','discussion',link('mailto:'+email+'?subject=Career%20enquiry','Email our team','btn bright'))}
<section class="section wrap intro"><h2>What to send us</h2><p>Include the role you are interested in, your availability and a CV. If you have a portfolio, link to a project and tell us which part you worked on. For engineering roles, a small code sample you have permission to share is useful.</p>${emailLink}</section>`;
export const blogData=[
 ['Planning a mobile app budget','mobile-app-budget',0,'The first estimate depends on what each user needs to do. A booking app looks simple until a second team needs to manage cancellations.',
 [['Describe one complete booking','Write down what happens from the first search to a confirmed slot. Now add the people behind the scenes. Who changes opening hours? Who can cancel a booking? A second role can mean a separate screen, new permissions and additional tests.'],['List the systems involved','A calendar, payment provider and CRM each add decisions. If a payment succeeds but the calendar update fails, someone needs to know which step to retry. Include these situations in the brief.'],['Separate launch from the next release','Ask for a quote that shows design, development, testing and store preparation separately. List recurring fees and maintenance alongside the build. A first version might need rescheduling immediately, while loyalty points can wait.']]],
 ['Does your sales team need a custom CRM?','custom-crm-checklist',2,'Follow a recent order through your sales process before deciding whether to configure your current CRM or build a new one.',
 [['Trace one real quote','Ask a sales rep to show you a recent enquiry. Mark every place they copied information, switched applications or waited for approval. Pay attention to the steps that only exist in a message thread.'],['Try configuration first','A missing pipeline stage or a reminder may be easy to add to your current tool. Test the change with one branch. If staff can complete the process without a separate spreadsheet, a rebuild may offer little value.'],['Identify the case for custom work','A custom system becomes more useful when dealer pricing, approval rules and dispatch records need to work together. Compare the cost of integration and migration with the time spent correcting duplicate records and chasing decisions.']]],
 ['Which questions should a chatbot answer?','chatbot-support-guide',4,'Use your support inbox to decide which questions an assistant can handle and which ones should reach a person.',
 [['Start with repeated questions','Group recent enquiries by topic after removing private details. Opening hours and product specifications are useful starting points when there is a current, approved source for each answer.'],['Draw a clear boundary','A bot may explain where a customer can check an order. Access to a specific order requires a separate identity check. Define the requests that should go directly to a person, such as a disputed charge.'],['Review missed answers','Test short questions, spelling mistakes and unavailable information. Review the handover with support staff. When the same question keeps reaching a person, decide whether to update the guide or keep the human review.']]]
];
export const blog=`<section class="section wrap"><div class="intro">${label('Shinshutsu blog')}<h1>Software planning guides</h1><p>Practical questions to ask before you commission an app, replace your CRM or automate customer support.</p></div>
<div class="card-grid">${blogData.map(([title,slug,i,desc])=>`<article class="service-card rise"><a href="${slug}.html"><div class="card-image">${photo(items[i].photo)}</div><div class="card-copy">${label(items[i].short)}<h3>${title}</h3><p>${desc}</p><span class="text-link">Read guide</span></div></a></article>`).join('')}</div></section>${cta()}`;
export const article=([title,slug,i,desc,sections])=>`<article class="wrap reading section">${label(link('blogs.html','All guides','crumb'))}<h1>${title}</h1><p class="lead">${desc}</p>${photo(items[i].photo,items[i].alt,'wide',true)}${sections.map(([t,b])=>`<h2>${t}</h2><p>${b}</p>`).join('')}${link(items[i].url,items[i].name,'text-link')}</article>${cta()}`;

