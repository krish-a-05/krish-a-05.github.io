/* Every fact on the site's 3D page, and its picture slots. This file is the source: the broadsheet
   carries the same facts by hand, so change both. */
const SKILLS=[
  ['R','Held','NHIS coverage study, DEXA analysis'],
  ['Python','Held','agentic-os, Finance Terminal, Dashboard'],
  ['IBM SPSS','Held','DEXA bone density analysis'],
  ['Next.js and TypeScript','Course proven','Rolodesk'],
  ['SQL','Learning, Oct 2026','Not yet claimed'],
  ['Tableau and Power BI','Learning, Oct 2026','Not yet claimed']
];
const METHOD=[
  ['Write the rules first','Every project carries a rules file. What may be claimed, what is banned, what done means.'],
  ['Plan in phases','Planned work lives in dated plan files. Built and verified work graduates into the project docs.'],
  ['Fan out on one spec','Several agents read one plan document instead of being briefed separately.'],
  ['Review the dangerous diffs by hand','Anything touching money, credentials or irreversible actions is read line by line. An agent reporting done is not evidence.'],
  ['Verify, then write it down','Each behaviour is exercised once, cheaply. Docs never claim unshipped code.']
];
const CERTS=[
  ['AI Fluency: Framework and Foundations','Anthropic','Jun 2026 · scored 10/10'],
  ['Claude Code in Action','Anthropic','Aug 2026'],
  ['Claude Platform 101','Anthropic','Jun 2026'],
  ['Claude Code 101','Anthropic','Jun 2026'],
  ['Introduction to Claude Cowork','Anthropic','Jul 2026'],
  ['Claude 101','Anthropic','May 2026']
];
const COURSES=[
  ['PH 101','Epidemiology','A'],['PH 102','Biostatistics','A'],
  ['PH 45','Health Research Methods','A'],['ECON 138','Economics of Discrimination','A'],
  ['PH 120','Health Policies for Healthy Lifestyles',''],['PH 110','Health Behavior and Chronic Disease',''],
  ['MGT 173','Project Management in Health Services','In progress'],
  ['PH 193','Public Health Capstone I','In progress']
];
export const STATIONS=[
 {id:'builds',kind:'Workstation',title:'Software I build and run',
  lede:'Three local-first applications, written and maintained solo.',
  entries:[
   {t:'agentic-os',s:'Python, local agents',p:'A local-first agent operating layer. Nothing it does leaves the machine.'},
   {t:'Automated Finance Terminal',s:'Python, Plotly Dash',p:'The live brokerage bridge is refused on every write path. A test fails if the guard marker is renamed, because an earlier wrong marker had quietly made the guard dead code.'},
   {t:'Personal Dashboard',s:'Python, Google Drive sync',p:'Inventory, calendar, tasks, workouts and skill tracking in one local app.'}
  ]},
 {id:'method',kind:'Whiteboard',title:'How I work with AI',
  lede:'The process, not the tool list.',
  entries:METHOD.map(function(m,i){return {t:(i+1)+'. '+m[0],s:'',p:m[1]};})},
 {id:'skills',kind:'Wall chart',title:'Skills, kept honest',
  lede:'Three states. In progress means not yet held.',
  entries:SKILLS.map(function(s){return {t:s[0],s:s[1],p:s[2]};})},
 {id:'education',kind:'Framed on the wall',title:'Education',
  lede:'Where the qualifications come from.',
  entries:[
   {t:'UC San Diego',logo:['img/logos/ucsd.svg',116,22],s:'B.S. Public Health, Health Policy and Management, expected Jun 2027',p:'Minor in Business Economics. GPA 3.8, Provost Honors.'},
   {t:'Irvine Valley College',logo:['img/logos/ivc.svg',106,28],s:'A.A. Liberal Studies, Honors Program',p:'GPA 3.7.'}
  ]},
 {id:'certifications',kind:'Framed on the wall',title:'Certifications',
  lede:'Six completed. Eight more are scheduled and none of those are done yet.',
  entries:CERTS.map(function(c){return {t:c[0],s:c[1],p:c[2]};})},
 {id:'coursework',kind:'Pinboard',title:'Graded coursework',
  lede:'What the degree actually covered.',
  entries:COURSES.map(function(c){return {t:c[0]+' '+c[1],s:'UC San Diego',
    p:c[2]==='In progress'?'In progress, Fall 2026.':(c[2]?'Final grade '+c[2]+'.':'')};})},
 {id:'engineering',kind:'Models on the credenza',title:'Engineering design',
  lede:'Two working machines, and the team that built them.',
  entries:[
   {t:'Team lead',s:'Three to five people, Aug 2021 to Jun 2023',p:'Delegated tasks, ran the timeline and presented each finished machine.'},
   {t:'Stick-Organizing Machine',s:'Aug 2022 to Jun 2023',p:'Designed and built in AutoCAD with 3D printed parts. Handled task deployment and workload delegation across the team.'},
   {t:'Marble-Separation Machine',s:'Aug 2021 to Dec 2022',p:'Designed and built in AutoCAD with 3D printed parts.'}
  ]},
 {id:'dexa',kind:'Report binder',title:'Bone density analysis',
  lede:'Statistical work on a scan dataset.',
  entries:[{t:'DEXA bone density analysis',s:'IBM SPSS, R',p:'Sourced, cleaned and modelled a bone mineral density dataset, then presented the findings to the course cohort.'}]},
 {id:'rolodesk',kind:'On the desk',title:'Rolodesk',
  lede:'A job application engine that never phones home.',
  entries:[{t:'Rolodesk',s:'Next.js, TypeScript',p:'A local-first job application engine. It builds a tailored resume per posting and keeps the application log on disk.'}]},
 {id:'experience',kind:'On the cabinet',title:'Experience',
  lede:'The two roles I hold today.',
  entries:[
   {t:'Handshake',s:'AI Analyst and Trainer, contractor, Jul 2026 to present',p:'Evaluates large language and multi vector models across audio, visual and text tasks on four projects. About 75 evaluation tasks across four model types.'},
   {t:'Elpis Labs x Alma Serum',s:'Associate, Sep 2026 to Nov 2026, New York, NY',p:'Matched as an associate with Alma Serum, an Italian startup turning dairy industry waste into skincare. Built and launched their website, tested their AI infrastructure and deployed several components, and worked with the CEO on US market entry.'}
  ]},
 {id:'nhis',kind:'Filing cabinet',title:'NHIS coverage study',
  lede:'The largest dataset I have led a team through.',
  entries:[{t:'NHIS health insurance coverage study',s:'R',p:'Coverage analysis across <span class="num">87,500</span> individuals. I led a group of three to four and delivered the report ahead of schedule.'}]},
 {id:'leadership',kind:'On the credenza',title:'Service and leadership',
  lede:'Money handled, hardware fixed, rooms run.',
  entries:[
   {t:'Public Health Brigades, UC San Diego chapter',s:'Finance Officer',p:''},
   {t:'Irvine Repair Consortium',s:'Technical Staff, Sep 2019 to Jun 2023',p:'Diagnosed, repaired and refurbished over 70 surplus Irvine Unified School District laptops for redistribution to students, in a districtwide technology reuse initiative.'},
   {t:'Memberships',s:'UC San Diego',p:'HMP3, Public Health Undergraduate Organization, Bioinformatics Club.'}
  ]}
];

/* Pictures shown at the top of a file when it opens. Put the file in img/ and name it here, for example
   binder: 'img/binder.jpg'. A slot with no file shows a labelled placeholder of the same size. */
export const PHOTOS = {};
/* the slots for each file: [key, width, height, what it shows] */
export const PICS={
  dexa:[['binder',168,112,'A figure from the bone density analysis']],
  education:[['diploma-1',120,90,'UC San Diego'],['diploma-2',120,90,'Irvine Valley College']],
  coursework:[['board-1',128,96,'Coursework photo'],['board-2',128,96,'Coursework photo']],
  engineering:[['machine',150,104,'The finished machines']]
};
