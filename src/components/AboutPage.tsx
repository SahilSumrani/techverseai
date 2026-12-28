import React from 'react';
import {Navbar} from './Navbar';
import {Footer} from './Footer';
import {ArrowDownRight, ArrowUpRight, Focus, GitBranch, MessageCircle, ShieldCheck} from 'lucide-react';
import './about-story.css';

const values=[
 {title:'Clarity before code',text:'We define the business goal, the scope and the priorities before development begins.',icon:Focus},
 {title:'Design with purpose',text:'We design for the people using the product, not just the appearance of the screen.',icon:GitBranch},
 {title:'Open communication',text:'We keep clients involved, share progress and discuss trade-offs throughout the build.',icon:MessageCircle},
 {title:'Care at every step',text:'We test the agreed scope and plan a responsible handover, with support agreed for each project.',icon:ShieldCheck}
];
export const AboutPage:React.FC=()=>(
 <div className="about-studio min-h-screen bg-white text-gray-900">
  <header className="about-hero-header"><Navbar motionPreview/></header>
  <main id="main-content">
   <section className="about-new-hero">
    <div className="about-studio-wrap">
     <h1>We design it.<br/><span>We build it.</span></h1>
     <div className="about-hero-row">
      <figure className="about-blueprint"><img src="/about/studio-blueprint.svg" alt="Concept illustration of connected digital product design and development layers" width="740" height="440" decoding="async"/><figcaption>From an idea to a working product.</figcaption></figure>
      <div className="about-hero-intro"><p>Techverse AI is an independent digital product studio based in New Delhi. We bring web, mobile and AI development together with thoughtful design.</p><a href="#bootstrapped" className="about-story-link">Discover our story <ArrowDownRight size={18} aria-hidden="true"/></a></div>
     </div>
    </div>
   </section>
   <section id="bootstrapped" className="about-studio-wrap about-new-story">
    <div className="about-story-mark"><span>Our beginnings</span><h2>Built independently.<br/>Growing with purpose.</h2></div>
    <div className="about-story-copy"><p>About a year ago, Sujay Kumar and Sahil Sumrani started Techverse AI with a simple goal: help businesses turn ideas into useful digital products. We started with client projects, learning directly from the challenges they wanted to solve.</p><p>Our first year took us from websites and apps to ecommerce, SaaS and AI-powered workflows. We remain bootstrapped, building through practical work and lasting client relationships.</p></div>
   </section>
   <section className="about-new-values">
    <div className="about-studio-wrap">
     <div className="about-values-head"><h2>Why<br/><span>Techverse AI?</span></h2><p>Client work is a collaboration, not just a handover. The way we build matters as much as what we build.</p></div>
     <div className="about-values-grid">{values.map(v=><article key={v.title}><v.icon size={28} strokeWidth={1.65} aria-hidden="true"/><h3>{v.title}</h3><p>{v.text}</p></article>)}</div>
    </div>
   </section>
   <section className="about-studio-wrap about-new-vision">
    <div className="about-vision-art" aria-hidden="true"><span>Idea</span><div className="about-vision-line"/><span>Design</span><div className="about-vision-line"/><span>Build</span><div className="about-vision-line"/><span>Launch</span></div>
    <div><h2>Good design meets<br/>practical engineering.</h2><p>Our vision is to make powerful digital products more approachable for growing businesses. From a first website to an AI-enabled workflow, we build around the goals and constraints that matter.</p><a href="/#services" className="about-story-link">Explore our services <ArrowUpRight size={17} aria-hidden="true"/></a></div>
   </section>
   <section className="about-studio-wrap about-new-end"><h2>Have an idea?<br/>Let's make it work.</h2><a href="/contact" className="motion-primary motion-press">Get in touch</a></section>
  </main><Footer/>
 </div>
);
