import { label, icon, link, photo, faqs, cta } from './ui.mjs';
const screens=[
 ['screen','compass','Discover events','Browse local workshops, cultural programmes and meetups in your feed. Open a listing to check the date and place.','Pangwyn discovery feed with upcoming events'],
 ['map','map','Explore the map','See events around you, narrow the map by category and choose a location that works for you.','Event pins and filters on the Pangwyn map'],
 ['profile','user','Manage your events','Set your location and return to your published and completed events from your profile.','Pangwyn profile with location and event history'],
 ['requests','users','Review guest requests','As a host, check who wants to join and switch between pending, approved and rejected requests.','Pangwyn guest list with approval statuses']
];
const device=(n,c,high=false)=>photo('pangwyn-'+screens[n][0],screens[n][4],'device '+c,high);
const external=(path,t,cls)=>`<a href="https://pangwyn.com/${path}" class="${cls}" target="_blank" rel="noopener">${t}</a>`;
export const product=`
<section class="product-hero" id="products">
 <div class="wrap split">
 <div class="product-copy">${label('A Shinshutsu product')}<h1>Pangwyn<span>.</span></h1><h2>Find your next event.<br>Or host it yourself.</h2>
 <p>Discover events near you, request a spot and meet people who share your interests. Hosting? Publish an event, manage your guest list and track attendance in one app.</p>
 <div class="actions">${external('','Visit Pangwyn','btn ink')}${link('#tour',icon('phone')+'Explore the app','btn outline')}</div></div>
 <div class="phones-art"><div class="orbits"></div>
 <div class="handsets">${device(1,'back-phone',true)}${device(0,'front-phone',true)}</div>
 <div class="medallion big">${photo('gold','Gold Pangwyn coin','',true)}</div>
 <div class="medallion small">${photo('silver','Silver Pangwyn coin','',true)}</div>
 </div></div>
</section>
<section class="wrap section split tour" id="tour">
 <div>${label('Inside Pangwyn')}<h2>Explore the app</h2>
 <div class="tour-controls" role="group" aria-label="Choose an app screen">${screens.map(([key,i,t,b],n)=>`
 <button type="button" aria-pressed="${n===0}" aria-controls="app-display" data-screen="${n}">${icon(i)}<span>${t}<span class="feature-text">${b}</span></span></button>`).join('')}</div>
 </div>
 <div class="tour-preview" id="app-display">
 <button class="enlarge" aria-label="Enlarge app screenshot" type="button">${screens.map(([key,i,t,b,alt],n)=>`<img src="media/pangwyn-${key}.webp" alt="${alt}" class="device" loading="lazy" ${n?'hidden':''}>`).join('')}<span>${icon('expand')}</span></button>
 </div>
</section>
<dialog class="zoom" aria-label="Pangwyn screenshot"><button aria-label="Close screenshot">${icon('close')}</button><img alt=""></dialog>
<section class="pale"><div class="wrap section split example category">
 <div>${label('Event discovery')}<h2>Find your crowd</h2><p>Choose a workshop to practise a new skill, find a college meetup or join a local charity drive. Community gatherings, religious events and cultural programmes have their own categories, too.</p>${external('features','See all features','text-link')}</div>
 <a class="zoom-cat" href="media/pangwyn-categories.webp" aria-label="Enlarge event categories">${photo('pangwyn-categories','Pangwyn categories for workshops, community, cultural events, meetups, religious events, college events and charity','wide')}</a>
</div></section>
<section class="wrap section split organiser">
 ${photo('conference','An audience watching a presentation in an auditorium','wide rise')}
 <div>${label('For organisers')}<h2>From listing to check-in</h2>
 ${[['Create your listing','Choose a banner, date, time, venue and guest limit.'],['Publish and invite','Put the event on the map and invite people who joined a previous gathering.'],['Manage your guest list','Review requests, approve guests and coordinate volunteers before the doors open.'],['Check attendance','Track who attended and bring the group together for the next event.']].map(([t,b])=>`<div class="organise-step">${icon('check')}<div><h3>${t}</h3><p>${b}</p></div></div>`).join('')}
 ${external('organizers','Explore organiser tools','text-link')}
 </div>
</section>
<section class="rewards"><div class="wrap section">${label('In-app rewards')}<h2>Pangwyn coins</h2>
 <div class="coins">
 <article class="rise"><div class="coin">${photo('gold','Pangwyn Gold coin')}</div><div><h3>Gold coins</h3><p>Organisers can use Gold coins to boost an event or feature a listing for more visibility.</p></div></article>
 <article class="rise"><div class="coin">${photo('silver','Pangwyn Silver coin')}</div><div><h3>Silver coins</h3><p>Collect everyday rewards and use them for available discounts or early access to trending events.</p></div></article></div>
 ${external('coins','How coins work','text-link')}</div>
</section>
${faqs([['How do I join an event?','Find an event in the feed or on the map. Check the date, venue and host details, then request to join. For events that require approval, the organiser reviews your request.'],['Where can I learn about sponsorship?',`Visit the ${external('sponsors','Pangwyn sponsorship page','text-link')} for information about event partnerships.`],['How can I send feedback?','Use the <a class="text-link" href="https://pangwyn.com/feedback">feedback form</a> or email <a class="text-link" href="mailto:info@pangwyn.com">info@pangwyn.com</a>.']],'Pangwyn FAQs')}
${cta('contact.html?service=0','Planning your own event app?','Discuss an app')}`;

