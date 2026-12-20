// Public service information. The first five indices retain the original URLs.
export const services = [
  {
    name:'Mobile app development', short:'Mobile apps', icon:'phone', photo:'mobile-app', alt:'A mobile app showing an activity chart on a smartphone',
    summary:'Build an Android or iOS app for booking appointments, managing field visits or finding local events.',
    intro:'Give customers a simple way to book a slot, or help field staff finish a job when their signal drops. We design the screens, connect your data and prepare your app for release.',
    offer:[
      ['App design and prototyping','Map the steps from sign-in to the first completed task. Test a tappable prototype with the people who will use it.'],
      ['Android and iOS engineering','Choose a shared Flutter or React Native codebase, or native Kotlin and Swift when the app needs deeper device access.'],
      ['Testing and store release','Check notifications, offline changes and recovery on target devices. Prepare release builds and store listing material.']
    ],
    use:'A field visit without reception', example:'A technician opens an assigned job before travelling. At the site, they record the work and attach a photo offline. When the connection returns, the app syncs the report and flags the job for review.',
    tech:['Flutter','React Native','Swift','Kotlin','Firebase'], related:[3,6],
    faq:[['Can one app serve both Android and iOS?','Often, yes. We check camera, location and background tasks first. Where both platforms support the same workflow, a shared codebase can simplify future releases.'],['What should I send for an estimate?','Describe the main task, user roles, supported devices, offline needs and any existing software the app must connect to. Sketches are welcome.']]
  },
  {
    name:'Website development', short:'Websites', icon:'globe', photo:'website', alt:'Website layouts and interface components on a desktop monitor',
    summary:'Turn searches into enquiries with a responsive business website, product catalogue or editable landing page.',
    intro:'Help visitors find a product, compare services and send an enquiry from any device. We build responsive websites with editable content and search-friendly HTML.',
    offer:[
      ['Page structure and design','Plan the navigation around customer questions. Preview the home, service, product and contact pages on mobile and desktop.'],
      ['Content management','Give editors control over products, photos and articles through WordPress or a headless CMS, with reusable layouts for new pages.'],
      ['Technical SEO','Write distinct titles and descriptions, compress large photos, add structured data and check site links, redirects and the XML sitemap.']
    ],
    use:'A searchable textile catalogue',example:'A buyer filters fabrics by material, opens a product page and asks for a sample. The enquiry includes the product reference, so sales staff know which fabric to discuss when they call back.',
    tech:['React','Next.js','WordPress','Node.js','Headless CMS'],related:[5,2],
    faq:[['Can we keep our existing domain?','Yes. Before launch we map current URLs to the new pages, identify redirects and check who manages the domain and hosting.'],['Can our staff update the website?','We can include an editor for the sections you change regularly and show your team how to publish a new page or replace a product photo.']]
  },
  {
    name:'Custom CRM development',short:'Custom CRM',icon:'users',photo:'crm',alt:'A sales dashboard open on a laptop',
    summary:'Bring leads, quotes and follow-ups into a shared sales pipeline with clear ownership for every deal.',
    intro:'Track a customer from their first enquiry to a repeat order. We build customer relationship management systems around the stages, approvals and reporting your sales team uses.',
    offer:[
      ['Lead capture and routing','Collect enquiries from web forms and approved messaging channels. Assign a sales owner by region, product or branch.'],
      ['Follow-ups and approvals','Set reminders for overdue calls, route discounts to a manager and record each decision in the customer history.'],
      ['Migration and reporting','Map spreadsheet columns, review potential duplicates and reconcile totals before switching over. Give managers a view of open deals and ageing quotes.']
    ],
    use:'A quote that needs approval',example:'A dealer requests a bulk price through the website. The sales rep prepares a quote, the branch manager approves the discount and the CRM schedules a follow-up. Everyone sees the same order history.',
    tech:['React','Python','PostgreSQL','MongoDB','Webhooks'],related:[6,7],
    faq:[['Can you import our existing spreadsheets?','Yes. We start with a sample file, agree how to handle duplicate contacts and missing fields, and test the import before moving the full dataset.'],['Can a CRM connect to WhatsApp?','With the appropriate business account and permissions, we can connect approved WhatsApp workflows to lead records and route conversations to the right owner.']]
  },
  {
    name:'Custom software development',short:'Custom software',icon:'code',photo:'software',alt:'Software source code displayed in a laptop editor',
    summary:'Replace manual handovers with booking systems, inventory tools, ERP modules and SaaS platforms.',
    intro:'When orders, bookings or stock changes depend on several spreadsheets, it is easy to lose track of the latest update. We build business software that keeps those records connected.',
    offer:[
      ['Business applications','Design inventory, scheduling or approval tools around the people who create, review and complete each task.'],
      ['SaaS platforms','Plan separate customer workspaces, user roles, onboarding and administration for a product that serves multiple organisations.'],
      ['Deployment and handover','Test the main workflows and error cases, document integrations and agree on release, backup and ongoing support responsibilities.']
    ],
    use:'Stock visibility across branches',example:'A warehouse reserves stock when an order is approved. A second branch can see the remaining quantity before promising delivery. If the order is cancelled, the reservation is released and the change appears in the activity log.',
    tech:['Python','Node.js','Docker','AWS','Azure'],related:[6,7],
    faq:[['Can we start with a single module?','Yes. Choose one recurring bottleneck, such as purchase approval. We define its inputs and outputs so the module can work alongside existing software.'],['What happens after launch?','Agree on support hours, response expectations and release ownership during scoping. Maintenance can cover fixes, monitoring and a planned queue of improvements.']]
  },
  {
    name:'AI chatbot development',short:'AI chatbots',icon:'chat',photo:'chatbot',alt:'A customer using a phone beside a laptop',
    summary:'Answer routine questions on your website or WhatsApp and hand complex requests to your team.',
    intro:'Customers often ask the same questions about products, service areas and appointments. An AI assistant can search your approved material, collect an enquiry and ask a person to step in when needed.',
    offer:[
      ['Knowledge base setup','Organise product information, FAQs and policies into a searchable collection. Set a process for removing outdated answers.'],
      ['Website and WhatsApp chat','Build short conversations to clarify a request, ask for the necessary contact details and route a lead to sales.'],
      ['Human handover','Define when to escalate, what context to share and who should receive it. Test unclear questions, missing information and requests for a person.']
    ],
    use:'A late enquiry about a product',example:'A visitor asks whether a product is available in a particular size. The assistant finds the size guide. If live stock is unavailable, it offers a callback and passes the product code to a sales rep.',
    tech:['Knowledge retrieval','WhatsApp Business API','Web widgets','Node.js'],related:[2,1],
    faq:[['What if the assistant has no reliable answer?','We can configure it to ask a clarifying question, offer a relevant contact or hand the conversation to staff. Test conversations help identify gaps in the source material.'],['What content should we prepare?','Start with current product guides, policies, common customer questions and examples of situations that always need a person. Remove private customer information from examples.']]
  },
  {
    name:'E-commerce development',short:'E-commerce',icon:'bag',photo:'commerce',alt:'Contactless payment at a retail counter',
    summary:'Connect your online catalogue, checkout, stock records and order updates in one shopping journey.',
    intro:'Make it easier to choose a product, check availability and complete a purchase on a phone. We connect storefront design to the fulfilment process behind each order.',
    offer:[
      ['Product discovery','Structure collections, search filters, size options, images and product details so buyers can compare items.'],
      ['Cart and checkout','Connect a payment provider and shipping options. Test successful payments, cancelled checkouts and delayed confirmations.'],
      ['Order management','Send confirmed orders to your team, update available stock and keep the customer informed through dispatch.']
    ],
    use:'Two sales channels, one stock count',example:'A shop sells the same products in store and online. When an online payment is confirmed, the stock record updates and the team receives a packing list with the correct size and colour.',
    tech:['React','Next.js','Product APIs','Webhooks'],related:[1,6],
    faq:[['Can we add a shop to an existing website?','Often, yes. We review your current CMS, product records and checkout requirements, then recommend an integrated shop or a connected storefront.'],['What does a product import need?','Prepare a sample catalogue with product codes, variants, prices, images and available quantities. Flag products with special shipping or tax rules.']]
  },
  {
    name:'API integration and automation',short:'API integration',icon:'network',photo:'interface',alt:'A designer arranging connected steps in a workflow',
    summary:'Connect your CRM, website and operations tools so staff can stop copying records between systems.',
    intro:'Remove repeated data entry between applications. We plan which system owns each record, connect the available APIs and give staff a way to resolve failed updates.',
    offer:[
      ['Integration planning','Review API access, field names, limits and ownership. Agree which changes trigger an update and which require approval.'],
      ['Workflow automation','Connect forms, order systems, CRM records and notifications through APIs, webhooks or scheduled imports.'],
      ['Recovery and monitoring','Handle duplicate messages, record errors and add ways to retry failed updates without creating extra orders.']
    ],
    use:'A lead goes straight to sales',example:'A buyer submits a quote request. The integration checks for an existing contact, creates a follow-up task and notifies the correct branch. If the CRM is offline, the request stays queued for another attempt.',
    tech:['REST APIs','Webhooks','Node.js','Python'],related:[2,3],
    faq:[['What if our current tool has no API?','We check whether it supports an approved export or scheduled import. A file-based exchange may work when a live connection is unavailable.'],['Can staff review an update first?','Yes. High-value orders, conflicting records and unusual changes can wait in a review queue before anything is written back.']]
  },
  {
    name:'Business intelligence dashboards',short:'Data dashboards',icon:'chart',photo:'analytics',alt:'A dashboard with line charts, activity bars and performance indicators',
    summary:'Compare sales, stock and team activity across branches with dashboards built from your existing records.',
    intro:'Give managers a consistent view of sales and operations. We agree how each measure is calculated, connect the available data and make it possible to inspect the records behind a total.',
    offer:[
      ['Data preparation','Check spreadsheet, CRM and database fields for mismatched labels, missing dates and duplicates before combining them.'],
      ['Performance dashboards','Design branch comparisons, date filters and drill-down views for revenue, order volume or the sales pipeline.'],
      ['Reporting routines','Set a refresh schedule, show when data was last updated and give team members access to the reports they need.']
    ],
    use:'A weekly branch review',example:'A sales lead sees that quotes have increased while confirmed orders have fallen. Filtering by branch and age reveals a group awaiting approval. The manager opens those quotes and assigns a reviewer.',
    tech:['SQL','Python','PostgreSQL','React'],related:[2,6],
    faq:[['Can a dashboard use spreadsheet data?','Yes. Consistent column names and a reliable update routine are the starting point. A database connection can replace the file import later.'],['How current will the figures be?','That depends on the source. We match the refresh interval to your decision, from a weekly report to event-based updates where the source supports them.']]
  }
].map((item,id)=>({...item,id,url:'service-'+id+'.html'}));
