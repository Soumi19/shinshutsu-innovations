import {esc, label, link} from './ui.mjs';

// Keep names, titles, photos and the AboutPage person records together.
export const team = [
  {name:'Dr. Lalit Sharma', role:'Founder', photo:'dr-lalit-sharma',
   bio:'Dr. Sharma founded Shinshutsu and Pangwyn. He works with both teams to turn customer needs into product priorities.',
   width:904, height:848},
  {name:'Soumi Ganguly', role:'Chief Technology Officer', abbreviation:'CTO', photo:'soumi-ganguly',
   bio:'Soumi leads the engineering team. She guides software design and testing from the first prototype through each release.',
   width:904, height:882},
  {name:'CA Divya Jain', role:'Chief Financial Officer', abbreviation:'CFO', photo:'ca-divya-jain',
   bio:'Divya manages budgets and cash flow. She helps both teams weigh project costs and plan for future investment.',
   width:1132, height:1242},
  {name:'Pushpendra Singh Solanki', role:'Senior Consultant', photo:'pushpendra-singh-solanki',
   bio:'Pushpendra advises clients on software projects. He studies how their teams work and identifies tasks to automate.',
   width:984, height:830}
];

export const aboutIntro = `
<section class="about-intro">
  <div class="wrap">
    <div>${label('About Shinshutsu')}<h1>A software company in Udaipur</h1></div>
    <div><p>From our base in Rajasthan, we design and develop mobile apps, websites and business software. We also build ${link('products.html','Pangwyn','text-link')}, our platform for discovering and managing local events.</p>
    ${link('contact.html','Talk to us','btn bright')}</div>
  </div>
</section>`;

export const teamSection = `
<section class="wrap team-section" id="team" aria-labelledby="team-heading">
  <div class="team-heading">
    <h2 id="team-heading">Meet Our Team</h2>
    <p>Shinshutsu Innovations Pvt Limited &amp; Pangwyn</p>
  </div>
  <div class="team-grid">
    ${team.map(({name,role,abbreviation,photo,bio,width,height})=>`
    <article class="team-member rise" id="${photo}">
      <div class="portrait">
        <img src="media/${photo}.webp" width="${width}" height="${height}" alt="${esc(name)}" decoding="async">
      </div>
      <h3>${esc(name)}</h3>
      <p class="team-role">${esc(role)}${abbreviation?' ('+abbreviation+')':''}</p>
      <p class="team-bio">${esc(bio)}</p>
    </article>`).join('')}
  </div>
</section>`;

export function addTeamSchema(graph, abs) {
  const organisation=graph.find(item=>item['@type']==='Organization');
  const page=graph.find(item=>item['@type']==='AboutPage');
  const entries=team.map(person=>({
    '@type':'Person', '@id':abs('about.html#'+person.photo), name:person.name,
    jobTitle:person.role, image:abs('media/'+person.photo+'.webp'),
    worksFor:{'@id':organisation['@id']},
    description:person.bio
  }));
  const people=entries.map(person=>({'@id':person['@id']}));
  organisation.founder=people[0];
  organisation.member=people;
  page.about={'@id':organisation['@id']};
  page.mentions=people;
  graph.push(...entries);
}
