import React from 'react';
import {Navbar} from './Navbar';
import {Footer} from './Footer';
import './about-story.css';

const approach = [
 ['Understand','We listen first, define the business problem and agree on clear requirements.'],
 ['Design','We plan the product experience around the people who will use it.'],
 ['Develop','We build and test the agreed solution, with clear communication throughout.'],
 ['Deliver','We hand over the product and discuss the right support and next steps.']
];
export const AboutPage:React.FC=()=>(
 <div className="about-studio min-h-screen bg-white text-gray-900">
  <header><Navbar motionPreview/></header>
  <main id="main-content">
   <section className="about-studio-hero">
    <div className="about-studio-wrap">
     <p className="about-studio-kicker">Techverse AI / New Delhi, India</p>
     <h1>We turn ideas into<br/><span>digital products.</span></h1>
     <div className="about-studio-hero-bottom"><p>An independent digital product and development agency for ambitious businesses. Built on practical design, software engineering and AI.</p><a href="/portfolio" className="motion-secondary motion-press">Explore our work</a></div>
    </div>
   </section>
   <section id="bootstrapped" className="about-studio-journey"><div className="about-studio-wrap about-studio-grid">
    <div><p className="about-studio-kicker">Our beginning</p><h2>Independent<br/>from day one.</h2></div>
    <div><p>Sujay Kumar and Sahil Sumrani started Techverse AI together about a year ago, beginning with client projects and a shared ambition to create useful digital products.</p><p>In our first year, we built our experience through direct client work, expanding from websites and apps into ecommerce, SaaS, and AI-powered solutions.</p><p>We remain bootstrapped, growing through the projects we deliver and the relationships we build.</p></div>
   </div></section>
   <section className="about-studio-wrap about-studio-method">
    <div><h2>Our approach.</h2><p>From the first conversation to delivery, we focus on what matters to the business.</p></div>
    <div className="about-studio-method-list">{approach.map(([name,desc])=><article key={name}><h3>{name}</h3><p>{desc}</p></article>)}</div>
   </section>
   <section className="about-studio-offerings"><div className="about-studio-wrap about-studio-grid"><h2>What we build.</h2><div><p>Custom websites, mobile apps, ecommerce, SaaS and AI products. We combine design and engineering to create solutions suited to each client's goals.</p><a href="/#services" className="motion-secondary motion-press">View our services</a></div></div></section>
   <section className="about-studio-wrap about-studio-end"><h2>Have something in mind?</h2><a href="/contact" className="motion-primary motion-press">Get in touch</a></section>
  </main><Footer/>
 </div>
);
