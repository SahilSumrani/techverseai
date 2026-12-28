import React,{useState,useRef,useEffect} from 'react';
import {ArrowUpRight,X} from 'lucide-react';
import {Navbar} from './Navbar';
import {DepthField} from './depth-field';
import {Footer} from './Footer';
import {portfolioProjects} from './portfolioProjects';
import content from '../data/serviceContent.json';
import {VoiceAssistantDemo,MobileConcept,WorkflowConcept,SearchConcept} from './ServiceDemos';

type Service={slug:string;kw:string;title:string;desc:string;intro:string;sections:string[][];faq:string[][]};
const services:Service[]=content.services;
const extra=content.extraSections as Record<string,string[][]>;
const final=content.finalSections as Record<string,string[][]>;
const supplement=content.supplementarySections as Record<string,string[][]>;
const faq=content.extraFaqs as Record<string,string[][]>;
const related=content.relatedPriorityLinks as Record<string,string[][]>;
const workByService:Record<string,{heading:string;projects:string[]}>={
 'website-development-company-delhi':{heading:'Websites we have built',projects:['Dyu Solar','Pratham Agenda News','University Updates']},
 'website-development-cost-delhi':{heading:'Website project examples',projects:['Dyu Solar','CYCLEN']},
 'mobile-app-development-company-delhi':{heading:'Product interface examples',projects:['University Updates','CareerVerse AI']},
 'shopify-development-company-delhi':{heading:'Ecommerce interface projects',projects:['CYCLEN','RTOShield']},
 'flutter-app-development-company-india':{heading:'Product interface examples',projects:['University Updates','CareerVerse AI']},
 'ai-chatbot-development-company-india':{heading:'AI product interfaces',projects:['CareerVerse AI']},
 'saas-development-company-india':{heading:'SaaS product previews',projects:['CareerVerse AI','RTOShield']},
 'app-development-cost-india':{heading:'Product scope examples',projects:['CareerVerse AI','RTOShield']},
 'ai-agent-development-company-india':{heading:'AI product interfaces',projects:['CareerVerse AI']},
 'ai-automation-agency-india':{heading:'Workflow product previews',projects:['RTOShield','CareerVerse AI']},
 'ui-ux-design-services':{heading:'Interface design work',projects:['CYCLEN','University Updates','CareerVerse AI']},
 'seo-ai-search-optimization':{heading:'Website examples',projects:['Dyu Solar','Pratham Agenda News']}
};
const display=(text:string)=>text[0].toUpperCase()+text.slice(1);
const serviceLabels:Record<string,string>={"website-development-company-delhi": "Website & Web App Development", "website-development-cost-delhi": "Website Project Pricing", "mobile-app-development-company-delhi": "Mobile App Development", "shopify-development-company-delhi": "Ecommerce & Shopify Development", "flutter-app-development-company-india": "Flutter Development", "ai-chatbot-development-company-india": "AI Chatbot Development", "saas-development-company-india": "Custom SaaS & MVP Development", "app-development-cost-india": "Mobile App Project Pricing", "ai-agent-development-company-india": "AI Agents & Voice Automation", "ai-automation-agency-india": "Business Workflow Automation", "ui-ux-design-services": "UI/UX Design", "seo-ai-search-optimization": "SEO & AI Search Optimization", "brand-identity-design-services": "Brand Identity Design"};
const labelFor=(path:string,fallback:string)=>serviceLabels[path.replace(/^\/|\/$/g,'')]||display(fallback);
const brandWorks=[
 {name:'Hatch',file:'hatch.webp',alt:'Hatch purple, coral and pink brand identity board with geometric forms',kind:'Identity system',w:1400,h:1050},
 {name:'Seetech',file:'seetech.webp',alt:'Seetech mint green and black brand presentation with advertising and interfaces',kind:'Brand applications',w:1400,h:1050},
 {name:'Break',file:'break.webp',alt:'Break red and cream food brand with packaging and typography examples',kind:'Food and packaging',w:736,h:1195},
 {name:'The Last Dollar',file:'the-last-dollar.webp',alt:'Black geometric TLD wordmark with purple dollar bill graphics',kind:'Visual identity',w:1200,h:675},
 {name:'Motion mark',file:'motion-mark.webp',alt:'Monochrome geometric symbol and motion mark',kind:'Motion identity',w:720,h:900}
];
type Preview={name:string;src:string;alt:string;description:string};
function useArtPreview(){
 const [item,setItem]=useState<Preview|null>(null);
 const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement|null>(null);
 useEffect(()=>{if(item&&!dialog.current?.open)dialog.current?.showModal()},[item]);
 function open(e:React.MouseEvent<HTMLButtonElement>,art:Preview){trigger.current=e.currentTarget;setItem(art)}
 const modal=<dialog ref={dialog} className="service-art-dialog" onClose={()=>{setItem(null);trigger.current?.focus()}} onClick={e=>{if(e.target===dialog.current)dialog.current?.close()}} aria-labelledby="service-art-title">{item&&<div className="service-art-inner"><header><div><h2 id="service-art-title">{item.name}</h2><p>{item.description}</p></div><button type="button" onClick={()=>dialog.current?.close()} aria-label="Close preview"><X size={23}/></button></header><img src={item.src} alt={item.alt}/></div>}</dialog>;
 return {open,modal}
}
function WorkGallery({slug}:{slug:string}){
 const {open,modal}=useArtPreview();
 const config=workByService[slug];if(!config)return null;
 const projects=config.projects.map(name=>portfolioProjects.find(p=>p.title===name)).filter((p):p is NonNullable<typeof p>=>!!p);
 return <section className="service-work service-editorial-work" aria-labelledby="service-work-heading"><h2 id="service-work-heading">{config.heading}</h2><div className="service-work-grid">{projects.map(p=><article key={p.title}><button type="button" aria-label={'Preview '+p.title} onClick={e=>open(e,{name:p.title,src:p.image,alt:p.imageAlt,description:p.description})}><img src={p.image} alt={p.imageAlt} width={1000} height={p.imageHeight} loading="lazy" decoding="async"/></button><div><h3>{p.title}</h3><span>{p.status||p.tag}</span><p>{p.description}</p></div></article>)}</div>{modal}</section>
}
function BrandGallery(){
 const {open,modal}=useArtPreview();
 return <section className="service-work service-brand-collection" aria-labelledby="brand-work-heading"><h2 id="brand-work-heading">Selected branding work</h2><p className="service-subcopy">Visual identity, packaging and motion design.</p><div className="service-brand-grid">{brandWorks.map(p=><figure className={p.name==='Break'?'brand-portrait':p.name==='Motion mark'?'brand-motion':''} key={p.name}>{p.name==='Motion mark'?<video controls muted playsInline preload="metadata" poster={'/service-work/'+p.file} aria-label="Motion identity video" width={p.w} height={p.h}><source src="/service-work/motion-mark.mp4" type="video/mp4"/></video>:<button type="button" aria-label={'Enlarge '+p.name} onClick={e=>open(e,{name:p.name,src:'/service-work/'+p.file,alt:p.alt,description:p.kind})}><img src={'/service-work/'+p.file} alt={p.alt} width={p.w} height={p.h} loading="lazy" decoding="async"/></button>}<figcaption><b>{p.name}</b><span>{p.kind}</span></figcaption></figure>)}</div>{modal}</section>
}
type DirectoryItem={slug:string;label:string;copy:string;points:string[];art?:'web'|'shop'|'agent'|'design'|'brand'};
const development:DirectoryItem[]=[
 {slug:'website-development-company-delhi',label:'Full Stack Development',copy:'Responsive websites and custom web applications built around your business.',points:['Custom web apps and portals','Business websites','Dashboards and integrations'],art:'web'},
 {slug:'mobile-app-development-company-delhi',label:'Mobile Apps',copy:'Android and iOS experiences designed for everyday use.',points:['React Native and Flutter','Native and cross-platform products']},
 {slug:'saas-development-company-india',label:'Custom SaaS & APIs',copy:'Scalable products, dashboards and integrations for new and growing teams.',points:['SaaS platforms','Custom MVPs and APIs']},
 {slug:'shopify-development-company-delhi',label:'Ecommerce Platforms',copy:'Online stores that bring the product, brand and checkout experience together.',points:['Shopify and custom storefronts','Product catalogues','Payment and order workflows'],art:'shop'}
];
const ai:DirectoryItem[]=[
 {slug:'ai-agent-development-company-india',label:'AI Agents & Voice Automation',copy:'Build purposeful assistants that help customers and teams complete everyday tasks.',points:['Voice assistant interfaces','Task-specific AI agents','Human handover'],art:'agent'},
 {slug:'ai-chatbot-development-company-india',label:'AI Chatbots',copy:'Conversational interfaces for customer support, lead capture and business information.',points:['Website chatbots','Knowledge-based assistants']},
 {slug:'ai-automation-agency-india',label:'Business Workflow Automation',copy:'Connect your tools and reduce repetitive steps with scoped workflows.',points:['CRM and tool integrations','Approvals and automation']}
];
const design:DirectoryItem[]=[
 {slug:'ui-ux-design-services',label:'UI/UX Design',copy:'Thoughtful digital experiences, from user journeys to the final interface.',points:['Wireframes and prototypes','Web and mobile interfaces','Reusable design components'],art:'design'},
 {slug:'brand-identity-design-services',label:'Branding & Visual Identity',copy:'Build a consistent visual signature for your business and its products.',points:['Logo and identity systems','Packaging and digital creatives'],art:'brand'},
 {slug:'seo-ai-search-optimization',label:'SEO & AI Search',copy:'Make your website easier to discover and understand across search engines and AI answers.',points:['Technical SEO','Content and search optimization']}
];
type ServiceMedia={src:string;alt:string;kind:'project'|'concept'|'brand';second?:string};
const projectMedia=(title:string):ServiceMedia=>{
 const project=portfolioProjects.find(p=>p.title===title)!;
 return {src:project.image,alt:project.imageAlt,kind:'project'};
};
const conceptMedia=(file:string,alt:string):ServiceMedia=>({src:'/service-work/'+file+'.png',alt,kind:'concept'});
const serviceMedia:Record<string,ServiceMedia>={
 'website-development-company-delhi':projectMedia('Dyu Solar'),
 'mobile-app-development-company-delhi':{src:'/service-work/freshcart-concept.webp',alt:'FreshCart original grocery delivery app UI concept with storefront, fresh food listing, and cart checkout on two phones',kind:'concept'},
 'flutter-app-development-company-india':conceptMedia('mobile-preview','StudySpace mobile education interface concept'),
 'saas-development-company-india':projectMedia('RTOShield'),
 'shopify-development-company-delhi':projectMedia('CYCLEN'),
 'ai-agent-development-company-india':conceptMedia('voice-preview','Techverse Assistant voice conversation interface demo'),
 'ai-chatbot-development-company-india':conceptMedia('chat-preview','Techverse Assistant sample chatbot conversation'),
 'ai-automation-agency-india':{src:'/service-work/n8n-workflow-concept.webp',alt:'n8n-style workflow concept connecting webhook, validation, AI classification, CRM, approval and notifications',kind:'concept'},
 'ui-ux-design-services':projectMedia('University Updates'),
 'brand-identity-design-services':{src:'/service-work/hatch.webp',second:'/service-work/seetech.webp',alt:'Hatch and Seetech visual identity mockups',kind:'brand'},
 'seo-ai-search-optimization':conceptMedia('search-preview','Illustrative optimized search result preview'),
 'website-development-cost-delhi':projectMedia('Pratham Agenda News'),
 'app-development-cost-india':conceptMedia('mobile-preview','Illustrative mobile product interface'),
};
function ServiceVisual({slug}:{slug:string}){
 const media=serviceMedia[slug];if(!media)return null;
 return <div className={'service-visual visual-'+media.kind}>
  <img src={media.src} alt={media.alt} loading="lazy" decoding="async"/>
  {media.second&&<img src={media.second} alt="Seetech brand identity presentation" loading="lazy" decoding="async"/>}
  {media.kind==='concept'&&<span className="service-visual-note">Interface concept</span>}
 </div>;
}
function RelatedServices({links}:{links:string[][]}){
 return <section className="service-related"><div className="related-heading"><h2>Related services</h2><a className="related-all" href="/services/">Browse all services</a></div><div className="related-grid">{links.map(([href,label])=>{
 const slug=href.replace(/^\/|\/$/g,'');const item=[...development,...ai,...design].find(x=>x.slug===slug);const copy=item?.copy||({'website-development-cost-delhi':'Plan your website budget around scope, integrations and business requirements.','app-development-cost-india':'Understand mobile app budgets and plan the features that matter.','flutter-app-development-company-india':'Build cross-platform mobile experiences with a single codebase.'} as Record<string,string>)[slug]||'Explore the service and plan your project.';
 return <a className="related-card" key={href} href={href}><ServiceVisual slug={slug}/><div className="related-card-copy"><h3>{labelFor(href,label)}</h3><p>{copy}</p></div></a>;
 })}</div></section>
}
function BentoCard({item}:{item:DirectoryItem}){
 return <a className={'service-index-row service-bento-card'+(serviceMedia[item.slug]?' has-art':'')} href={'/'+item.slug+'/'} aria-label={'Explore '+item.label}>
 <ServiceVisual slug={item.slug}/><div className="service-bento-copy"><h4>{item.label}</h4><p>{item.copy}</p>{item.points.length>0&&<ul>{item.points.map(point=><li key={point}>{point}</li>)}</ul>}</div>
 </a>
}
function CompactService({slug,label}:{slug:string;label:string}){
 const service=services.find(s=>s.slug===slug);
 return <a className="service-index-row service-bento-extra" href={slug==='prebuilt'?'/prebuilt':'/'+slug+'/'} aria-label={'Explore '+label}><span>{label}</span><ArrowUpRight size={17} aria-hidden="true"/></a>
}
function ServiceDirectory(){
 const [active,setActive]=useState('all');
 const options=[{id:'all',label:'All services'},{id:'development',label:'Development'},{id:'ai',label:'AI & Automation'},{id:'design',label:'Design & Growth'},{id:'cost',label:'Pricing Guides'}];
 const visible=(id:string)=>active==='all'||active===id;
 return <section className="service-directory service-bento-index" aria-label="Explore our services">
 <div className="service-index-tabs bento-tabs" role="group" aria-label="Filter services">{options.map(g=><button type="button" key={g.id} aria-pressed={active===g.id} onClick={()=>setActive(g.id)}>{g.label}</button>)}</div>
 {visible('development')&&<section className="service-bento-section"><div className="bento-heading"><h2 id="service-index-heading">Development</h2><p>Build websites, apps and software products around the way your business works.</p></div><div className="service-bento-grid development-bento">{development.map(item=><BentoCard key={item.slug} item={item}/>)}</div><div className="bento-extra-links"><CompactService slug="flutter-app-development-company-india" label="Flutter development"/><CompactService slug="prebuilt" label="Prebuilt SaaS"/></div></section>}
 {visible('ai')&&<section className="service-bento-section"><div className="bento-heading"><h2>AI & Automation</h2><p>Intelligent interfaces and connected workflows for everyday business tasks.</p></div><div className="service-bento-grid three-bento">{ai.map(item=><BentoCard key={item.slug} item={item}/>)}</div></section>}
 {visible('design')&&<section className="service-bento-section"><div className="bento-heading"><h2>Design & Growth</h2><p>Make your brand and digital products easier to recognize, use and discover.</p></div><div className="service-bento-grid three-bento">{design.map(item=><BentoCard key={item.slug} item={item}/>)}</div></section>}
 {visible('cost')&&<section className="service-bento-section bento-cost"><div className="bento-heading"><h2>Pricing Guides</h2><p>Understand scope and plan your development budget.</p></div><div className="bento-extra-links"><CompactService slug="website-development-cost-delhi" label="Website project pricing"/><CompactService slug="app-development-cost-india" label="Mobile app project pricing"/></div></section>}
 </section>
}
function Demo({slug}:{slug:string}){
 if(slug==='ai-agent-development-company-india')return <VoiceAssistantDemo voiceMode/>;
 if(slug==='ai-chatbot-development-company-india')return <VoiceAssistantDemo/>;
 if(slug==='mobile-app-development-company-delhi'||slug==='flutter-app-development-company-india'||slug==='app-development-cost-india')return <MobileConcept/>;
 if(slug==='ai-automation-agency-india'||slug==='saas-development-company-india')return <WorkflowConcept/>;
 if(slug==='seo-ai-search-optimization')return <SearchConcept/>;
 return null;
}
export function ServicePages({slug}:{slug:string}){
 const service=services.find(x=>x.slug===slug);
 const heading=service?labelFor(service.slug,service.kw):'Web, App and AI Development Services';
 const questions=service?[...service.faq,...(faq[slug]||[])]:[];
 const details=service?[...(extra[slug]||[]),...(final[slug]||[]),...(supplement[slug]||[])]:[];
 const links=service?(related[slug]||services.filter(x=>x.slug!==slug).slice(0,3).map(x=>['/'+x.slug+'/',display(x.kw)])):[];
 return <div className={'service-page'+(!service?' service-directory-page':'')}><header id="top" className="w-full bg-cover bg-center relative" style={{backgroundImage:"url('/common/Bg2.webp')"}}><Navbar motionPreview/></header>
 <main id="main-content" className="service-main">
 <nav className="service-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span>{service?<><a href="/services/">Services</a><span>/</span><span aria-current="page">{heading}</span></>:<span aria-current="page">Services</span>}</nav>
 {service?<section className="service-page-hero"><h1>{heading}</h1><p>{service.intro}</p><a className="service-primary" href="/contact">Get a project quote</a></section>:<section className="service-page-hero service-index-hero services-depth-hero"><div className="services-depth-art" aria-hidden="true"><DepthField images={['/customized/dyu-solar-showcase.webp','/customized/cyclen-showcase.webp','/customized/careerverse-ai-showcase.webp','/customized/university-updates-showcase.webp','/service-work/hatch.webp','/service-work/seetech.webp']} showText={false} height="100%" count={30} spread={20} imageSize={6.8} imageRadius={8} speed={5} entryBurst={55} entryDuration={2.5} scrollBoost={18} rotationSpeed={7} background="#ffffff" color="#111827"/></div><div className="services-depth-copy"><h1>{heading}</h1><a className="service-primary" href="/contact">Get a project quote</a></div></section>}
 {service?<>
 {slug==='brand-identity-design-services'?<BrandGallery/>:<Demo slug={slug}/>}
 <section className="service-detail-block"><h2>What we can help with</h2><div className="service-detail-grid">{service.sections.map(([h,p])=><article key={h}><h3>{h}</h3><p>{p}</p></article>)}</div></section>
 {slug!=='brand-identity-design-services'&&<WorkGallery slug={slug}/>}
 {details.length>0&&<section className="service-more"><h2>Planning your project</h2>{details.map(([h,p])=><details key={h}><summary>{h}</summary><p>{p}</p></details>)}</section>}
 <section className="service-faq"><h2>Frequently asked questions</h2>{questions.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
 <RelatedServices links={links}/>
 </>:<ServiceDirectory/>}
 <section className="service-end"><div><h2>Have a project in mind?</h2><p>Let's discuss what you want to build.</p></div><a className="service-primary" href="/contact">Get in touch</a></section>
 </main><Footer/></div>
}
