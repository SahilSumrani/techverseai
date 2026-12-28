import React,{useState,useRef,useEffect} from 'react';
import {ArrowUpRight,X} from 'lucide-react';
import {Navbar} from './Navbar';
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
function ServiceIllustration({type}:{type:NonNullable<DirectoryItem['art']>}){
 if(type==='brand')return <div className="service-bento-brand-art" aria-hidden="true"><img src="/service-work/hatch.webp" alt="" width={1400} height={1050} loading="lazy"/><img src="/service-work/seetech.webp" alt="" width={1400} height={1050} loading="lazy"/></div>;
 return <svg className="service-bento-art" viewBox="0 0 270 160" fill="none" aria-hidden="true">
 <ellipse cx="135" cy="137" rx="108" ry="12" fill="#dce4f1" opacity=".6"/>
 <g stroke="#17233d" strokeWidth="1.4" strokeLinejoin="round">
 {type==='web'?<>
 <path d="M38 37 166 18 224 45 96 65Z" fill="#d7e8ff"/><path d="M38 37v78l58 27V65Z" fill="#b9d4fb"/><path d="M96 65 224 45v78L96 142Z" fill="#fff"/>
 <path d="m96 80 128-20v-15L96 65Z" fill="#e9eff9"/><circle cx="107" cy="70" r="2" fill="#2563eb"/><circle cx="114" cy="69" r="2" fill="#8194b5"/>
 <path d="m108 90 48-7v35l-48 7Z" fill="#2563eb"/><path d="m164 81 47-7v11l-47 7Z" fill="#dbeafe"/><path d="m164 100 47-7m-47 13 38-6m-38 13 47-7" stroke="#8295b2" strokeLinecap="round"/>
 <path d="M15 76 61 68l24 12-46 8Z" fill="#fff"/><path d="M39 88 85 80v43l-46 8Z" fill="#dbeafe"/><path d="M15 76v43l24 12V88Z" fill="#adcaf6"/><path d="m47 97 29-5m-29 13 22-4m-22 13 29-5" stroke="#2563eb" strokeLinecap="round"/>
 </>:type==='shop'?<>
 <path d="M46 29 179 15l45 25-133 14Z" fill="#e8f0fc"/><path d="M46 29v88l45 26V54Z" fill="#c1d6f6"/><path d="M91 54 224 40v88L91 143Z" fill="#fff"/><path d="m91 68 133-14V40L91 54Z" fill="#dbeafe"/>
 <path d="m104 77 47-5v38l-47 5Z" fill="#dceaff"/><path d="m159 71 51-6v38l-51 6Z" fill="#f1f5f9"/><path d="m114 86 26-3-4 20-18 2Z" fill="#2563eb"/><path d="m122 86 1-5 7-1 2 5" stroke="#17233d"/>
 <path d="m169 79 30-3m-30 10 20-2m-20 9 30-3" stroke="#7386a4" strokeLinecap="round"/>
 <path d="m106 122 37-4v7l-37 4Zm57-7 40-4v7l-40 4Z" fill="#2563eb"/>
 <path d="m10 83 36-4 28 15-36 4Z" fill="#fff"/><path d="M38 98 74 94v33l-36 4Z" fill="#dbeafe"/><path d="M10 83v33l28 15V98Z" fill="#9fbff0"/>
 </>:type==='agent'?<>
 <rect x="47" y="20" width="175" height="115" rx="16" fill="#fff"/><path d="M47 47h175" stroke="#d2dcec"/><circle cx="64" cy="33" r="7" fill="#2563eb"/><path d="M77 32h49" stroke="#8ca4ce" strokeLinecap="round"/><rect x="63" y="59" width="112" height="22" rx="8" fill="#e8f1ff" stroke="#d2dcec"/><rect x="110" y="90" width="97" height="22" rx="8" fill="#2563eb" stroke="#2563eb"/><path d="M32 76v15m-8-20v25m-8-16v7m219-9v17m8-26v35m8-24v13" stroke="#2563eb" strokeWidth="3" strokeLinecap="round"/>
 </>:<>
 <path d="m33 37 125-17 60 25L93 62Z" fill="#dbeafe"/><path d="M33 37v78l60 24V62Z" fill="#b9d4fb"/><path d="m93 62 125-17v78L93 139Z" fill="#fff"/>
 <path d="m102 72 48-6v46l-48 6Z" fill="#e1ecff"/><path d="m158 64 48-6v18l-48 7Z" fill="#2563eb"/><path d="m158 92 48-7v24l-48 7Z" fill="#b9d4fb"/><path d="m113 84 25-4m-25 13 25-4m-25 14 17-3" stroke="#2563eb" strokeLinecap="round"/>
 <rect x="12" y="22" width="38" height="57" rx="6" fill="#fff"/><path d="M21 32h20v14H21z" fill="#2563eb"/><path d="M21 54h20m-20 7h15m-15 7h20" stroke="#8395b3" strokeLinecap="round"/>
 </>}
 </g></svg>
}
function BentoCard({item}:{item:DirectoryItem}){
 const service=services.find(s=>s.slug===item.slug);
 return <a className={'service-index-row service-bento-card'+(item.art?' has-art':'')} href={'/'+item.slug+'/'} aria-label={'Explore '+item.label}>
 {item.art&&<ServiceIllustration type={item.art}/>}<div><h4>{item.label}</h4><p>{item.copy}</p>{item.points.length>0&&<ul>{item.points.map(point=><li key={point}>{point}</li>)}</ul>}</div>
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
 return <div className="service-page"><header id="top" className="w-full bg-cover bg-center relative" style={{backgroundImage:"url('/common/Bg2.webp')"}}><Navbar motionPreview/></header>
 <main id="main-content" className="service-main">
 <nav className="service-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span>{service?<><a href="/services/">Services</a><span>/</span><span aria-current="page">{heading}</span></>:<span aria-current="page">Services</span>}</nav>
 <section className={'service-page-hero'+(!service?' service-index-hero':'')}><h1>{heading}</h1><p>{service?service.intro:'Explore website and mobile development, AI agents, workflow automation, SaaS, design, SEO and branding from Techverse AI in New Delhi.'}</p><a className="service-primary" href="/contact">Get a project quote</a></section>
 {service?<>
 {slug==='brand-identity-design-services'?<BrandGallery/>:<Demo slug={slug}/>}
 <section className="service-detail-block"><h2>What we can help with</h2><div className="service-detail-grid">{service.sections.map(([h,p])=><article key={h}><h3>{h}</h3><p>{p}</p></article>)}</div></section>
 {slug!=='brand-identity-design-services'&&<WorkGallery slug={slug}/>}
 {details.length>0&&<section className="service-more"><h2>Planning your project</h2>{details.map(([h,p])=><details key={h}><summary>{h}</summary><p>{p}</p></details>)}</section>}
 <section className="service-faq"><h2>Frequently asked questions</h2>{questions.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
 <section className="service-related"><h2>Related services</h2><div>{links.map(([href,label])=><a key={href} href={href}>{labelFor(href,label)}</a>)}<a href="/services/">Browse all services</a></div></section>
 </>:<ServiceDirectory/>}
 <section className="service-end"><div><h2>Have a project in mind?</h2><p>Let's discuss what you want to build.</p></div><a className="service-primary" href="/contact">Get in touch</a></section>
 </main><Footer/></div>
}
