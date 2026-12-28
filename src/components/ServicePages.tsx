import React from 'react';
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
const workByService:Record<string,string[]>={
 'website-development-company-delhi':['Dyu Solar','University Updates','Pratham Agenda News','Vinayak Jyotish'],
 'website-development-cost-delhi':['Dyu Solar','CYCLEN'],
 'mobile-app-development-company-delhi':['University Updates','CareerVerse AI','RTOShield'],
 'shopify-development-company-delhi':['CYCLEN','RTOShield'],
 'flutter-app-development-company-india':['University Updates','CareerVerse AI'],
 'ai-chatbot-development-company-india':['CareerVerse AI'],
 'saas-development-company-india':['CareerVerse AI','RTOShield'],
 'app-development-cost-india':['CareerVerse AI','RTOShield'],
 'ai-agent-development-company-india':['CareerVerse AI'],
 'ai-automation-agency-india':['RTOShield','CareerVerse AI'],
 'ui-ux-design-services':['CYCLEN','University Updates','Dyu Solar','CareerVerse AI'],
 'seo-ai-search-optimization':['Dyu Solar','Pratham Agenda News','University Updates'],
 'brand-identity-design-services':['CYCLEN','Dyu Solar','Vinayak Jyotish']
};
const display=(text:string)=>text[0].toUpperCase()+text.slice(1);
const brandWorks=[
 {name:'The Last Dollar',file:'the-last-dollar.webp',alt:'Black geometric TLD wordmark with purple dollar bill graphics',kind:'Visual identity',w:1200,h:675},
 {name:'Hatch',file:'hatch.webp',alt:'Hatch purple, coral and pink brand identity board with geometric forms',kind:'Identity system',w:1400,h:1050},
 {name:'Seetech',file:'seetech.webp',alt:'Seetech mint green and black brand presentation with advertising and interfaces',kind:'Brand applications',w:1400,h:1050},
 {name:'Break',file:'break.webp',alt:'Break red and cream food brand with packaging and typography examples',kind:'Food and packaging',w:736,h:1195},
 {name:'Motion mark',file:'motion-mark.webp',alt:'Monochrome geometric symbol and motion mark',kind:'Motion identity',w:720,h:900}
];
function WorkGallery({slug}:{slug:string}){
 const projects=(workByService[slug]||[]).map(name=>portfolioProjects.find(p=>p.title===name)).filter((p):p is NonNullable<typeof p>=>!!p);
 if(!projects.length)return null;
 return <section className="service-work" aria-labelledby="service-work-heading"><div className="service-section-heading"><h2 id="service-work-heading">Related project work</h2><a href="/portfolio">View portfolio</a></div><p className="service-subcopy">Explore selected work and product previews relevant to this service.</p><div className="service-work-grid">{projects.map(p=><article key={p.title}><a href="/portfolio" aria-label={'Explore '+p.title+' in the portfolio'}><img src={p.image} alt={p.imageAlt} width={1000} height={p.imageHeight} loading="lazy" decoding="async"/></a><div><span>{p.status||p.tag}</span><h3>{p.title}</h3><p>{p.description}</p></div></article>)}</div></section>
}
function BrandGallery(){return <section className="service-work" aria-labelledby="brand-work-heading"><div className="service-section-heading"><h2 id="brand-work-heading">Brand identity collection</h2></div><p className="service-subcopy">Uploaded visual identity, packaging and motion design explorations.</p><div className="service-brand-grid">{brandWorks.map(p=><figure key={p.name}>{p.name==='Motion mark'?<video controls muted playsInline preload="none" poster={'/service-work/'+p.file} aria-label="Motion identity video" width={p.w} height={p.h}><source src="/service-work/motion-mark.mp4" type="video/mp4"/></video>:<img src={'/service-work/'+p.file} alt={p.alt} width={p.w} height={p.h} loading="lazy" decoding="async"/>}<figcaption><b>{p.name}</b><span>{p.kind}</span></figcaption></figure>)}</div></section>}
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
 <section className="service-page-hero"><h1>{heading}</h1><p>{service?service.intro:'Explore website and mobile development, AI agents, workflow automation, SaaS, design, SEO and branding from Techverse AI in New Delhi.'}</p><a className="service-primary" href="/contact">Get a project quote</a></section>
 {service?<>
 <Demo slug={slug}/>
 <section className="service-detail-block"><h2>What we can help with</h2><div className="service-detail-grid">{service.sections.map(([h,p])=><article key={h}><h3>{h}</h3><p>{p}</p></article>)}</div></section>
 {slug==='brand-identity-design-services'&&<BrandGallery/>}
 <WorkGallery slug={slug}/>
 {details.length>0&&<section className="service-more"><h2>Planning your project</h2>{details.map(([h,p])=><details key={h}><summary>{h}</summary><p>{p}</p></details>)}</section>}
 <section className="service-faq"><h2>Frequently asked questions</h2>{questions.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
 <section className="service-related"><h2>Related services</h2><div>{links.map(([href,label])=><a key={href} href={href}>{display(label)}</a>)}<a href="/services/">Browse all services</a></div></section>
 </>:<><section className="service-directory"><h2>Explore our services</h2><div className="service-directory-grid">{services.map(s=><article key={s.slug}><h3><a href={'/'+s.slug+'/'}>{display(s.kw)}</a></h3><p>{s.desc}</p><a className="service-directory-link" href={'/'+s.slug+'/'} aria-label={'Explore '+s.kw}>Explore service</a></article>)}<article><h3><a href="/prebuilt">Prebuilt SaaS</a></h3><p>Explore ready-to-customize product options and delivery scope.</p><a className="service-directory-link" href="/prebuilt">Explore service</a></article></div></section><WorkGallery slug="website-development-company-delhi"/></>}
 <section className="service-end"><div><h2>Have a project in mind?</h2><p>Let's discuss what you want to build.</p></div><a className="service-primary" href="/contact">Get in touch</a></section>
 </main><Footer/></div>
}
