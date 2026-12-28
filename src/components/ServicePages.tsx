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
const groups=[
 {id:'development',label:'Development',description:'Websites, apps and software products.',items:[['website-development-company-delhi','Website & web app development'],['mobile-app-development-company-delhi','Mobile app development'],['flutter-app-development-company-india','Flutter development'],['shopify-development-company-delhi','Ecommerce & Shopify'],['saas-development-company-india','SaaS & MVP development'],['prebuilt','Prebuilt SaaS']]},
 {id:'ai',label:'AI & Automation',description:'Intelligent interfaces and connected business workflows.',items:[['ai-chatbot-development-company-india','AI chatbot development'],['ai-agent-development-company-india','AI agents & voice automation'],['ai-automation-agency-india','Business workflow automation']]},
 {id:'design',label:'Design & Growth',description:'Brand, product experience and search visibility.',items:[['ui-ux-design-services','UI/UX design'],['brand-identity-design-services','Brand identity'],['seo-ai-search-optimization','SEO & AI search optimization']]},
 {id:'cost',label:'Cost Guides',description:'Understand scope and plan your project budget.',items:[['website-development-cost-delhi','Website development cost'],['app-development-cost-india','App development cost']]}
];
function ServiceDirectory(){
 const [active,setActive]=useState('all');
 return <section className="service-directory service-index" aria-labelledby="service-index-heading">
 <div className="service-index-title"><h2 id="service-index-heading">Explore our services</h2><span>Find the right expertise for your project.</span></div>
 <div className="service-index-tabs" role="group" aria-label="Filter services">{[{id:'all',label:'All services'},...groups].map(g=><button type="button" key={g.id} aria-pressed={active===g.id} onClick={()=>setActive(g.id)}>{g.label}</button>)}</div>
 <div className="service-index-groups">{groups.filter(g=>active==='all'||active===g.id).map(g=><section className="service-index-group" key={g.id}><div className="service-index-group-label"><h3>{g.label}</h3><p>{g.description}</p></div><div className="service-index-rows">{g.items.map(([slug,label])=>{const s=services.find(x=>x.slug===slug),href=slug==='prebuilt'?'/prebuilt':'/'+slug+'/';return <a className="service-index-row" key={slug} href={href} aria-label={'Explore '+(s?.kw||'prebuilt SaaS')}><div><h4>{label}</h4><p>{s?.desc||'Ready-to-customize products, with delivery scope agreed before work starts.'}</p></div><ArrowUpRight size={19} aria-hidden="true"/></a>})}</div></section>)}</div>
 </section>
}
function Demo({slug}:{slug:string}){
 if(slug==='ai-chatbot-development-company-india'||slug==='ai-agent-development-company-india') return <VoiceAssistantDemo/>;
 if(slug==='mobile-app-development-company-delhi'||slug==='flutter-app-development-company-india'||slug==='app-development-cost-india')return <MobileConcept/>;
 if(slug==='ai-automation-agency-india'||slug==='saas-development-company-india')return <WorkflowConcept/>;
 if(slug==='seo-ai-search-optimization')return <SearchConcept/>;
 return null;
}
export function ServicePages({slug}:{slug:string}){
 const service=services.find(x=>x.slug===slug);
 const heading=service?display(service.kw):'Web, App and AI Development Services';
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
 <section className="service-related"><h2>Related services</h2><div>{links.map(([href,label])=><a key={href} href={href}>{display(label)}</a>)}<a href="/services/">Browse all services</a></div></section>
 </>:<ServiceDirectory/>}
 <section className="service-end"><div><h2>Have a project in mind?</h2><p>Let's discuss what you want to build.</p></div><a className="service-primary" href="/contact">Get in touch</a></section>
 </main><Footer/></div>
}
