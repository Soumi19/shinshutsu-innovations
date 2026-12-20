import { services } from './services.mjs';
import { label, link, icon, emailLink, email, address } from './ui.mjs';
export function contact(api){
 return `<section class="wrap section contact-layout">
 <div>${label('Contact Shinshutsu')}<h1>Tell us about your project.</h1><p>Request a free quote. Tell us who will use the product, what they need to do and which tools you already use.</p>
 <div class="contact-info"><h2>Email and phone</h2>${emailLink}${link('tel:+918741873143','+91 87418 73143','')}${link('tel:+919166337117','+91 91663 37117','')}
 <h2>Office</h2><p>${address}</p>${link('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(address),icon('pin')+'Open in Google Maps','text-link')}</div></div>
 <form class="enquiry" id="enquiry" method="post" action="${api?'/api/enquiries':'mailto:'+email}">
 <div><h2>Project enquiry</h2><p>Fields marked * are required.</p></div>
 <label>Your name *<input required name="name" autocomplete="name" maxlength="120"></label>
 <label>Email address *<input required name="email" type="email" autocomplete="email" maxlength="254"></label>
 <label>Phone<input type="tel" name="phone" autocomplete="tel" maxlength="30"></label>
 <label>Company<input name="company" autocomplete="organization" maxlength="160"></label>
 <label class="full">Interested in<select name="service"><option>General enquiry</option>${services.map(s=>`<option data-id="${s.id}">${s.name}</option>`).join('')}<option>Client portal access</option></select></label>
 <label class="full">Project details *<textarea rows="5" name="message" required maxlength="${api?5000:1400}" placeholder="What would you like to build or improve?"></textarea></label>
 <div><button type="submit" class="btn ink">${api?'Send enquiry':'Prepare email'}</button>
 <p>${api?'Your enquiry goes to the Shinshutsu team.':'Review your draft below, then open your email app to send it.'}</p><output role="status"></output></div>
 ${api?'':`<div id="draft" hidden><h3>Your email draft</h3><pre></pre><div class="actions"><a class="btn ink" id="send-mail">Open email app</a><button type="button" id="copy" class="btn outline">${icon('copy')}Copy draft</button></div><p>Or send the text to ${emailLink}.</p><output role="status"></output></div>`}
 </form></section>`;
}
export function client(api){
 return `<section class="section wrap intro"><div class="narrow">${label('Project support')}<h1>Client portal</h1>${api?'<div id="account"></div>':`<p>For access to an existing project or an update on your milestones, request a sign-in link from your project contact. Include your company and project name.</p>${link('contact.html?service=portal','Request portal access','btn ink')}`}</div></section>`;
}
export function privacy(api){
 return `<section class="section wrap reading">${label('Shinshutsu Innovations')}<h1>Privacy information</h1><h2>Enquiries and updates</h2>
 <p>${api?'Submitting the form sends your contact details, service selection and project description to our enquiry database. The newsletter form stores the email address you provide. The client portal uses cookies to manage your signed-in session.':'The enquiry form prepares an email draft in your browser. You choose whether to send it using your email app. Newsletter requests and job applications also use your email app.'}</p>
 <p>Only include information relevant to your request. Keep passwords, payment details and private customer records out of your enquiry.</p>
 <h2>External links</h2><p>Opening Pangwyn or Google Maps takes you to another service. Each service has its own privacy practices.</p>
 <h2>Contact</h2><p>To request a correction, ask about the information you shared or unsubscribe from updates, contact ${emailLink}.</p></section>`;
}
