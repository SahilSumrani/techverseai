import React from 'react';
import {Navbar} from './Navbar';
import {Footer} from './Footer';
import './about-story.css';

const approach = [
  ['Understand the goal', 'We discuss your business, audience and requirements before defining the scope.'],
  ['Design the experience', 'We plan the user journey and design around the people who will use the product.'],
  ['Build and test', 'We develop the agreed features, share progress and test the product before launch.'],
  ['Launch and support', 'We plan the handover and agree on the support your project needs.']
];

export const AboutPage: React.FC = () => (
  <div className="about-studio min-h-screen bg-white text-gray-900">
    <header className="about-hero-header"><Navbar motionPreview/></header>
    <main id="main-content">
      <section className="about-new-hero">
        <div className="about-studio-wrap">
          <nav className="about-crumb" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">About Us</span></nav>
          <h1>We turn ideas into<br className="about-desktop-break"/><span> digital products.</span></h1>
          <p className="about-lead">Techverse AI is an independent web, mobile app and AI development agency based in New Delhi. We work with startups and businesses to design, build and launch products that solve practical problems.</p>
        </div>
      </section>
      <div className="about-studio-wrap">
        <section id="bootstrapped" className="about-new-story">
          <div>
            <h2>Our story</h2>
            <p>Techverse AI began when Sujay Kumar and Sahil Sumrani came together with a shared interest in building digital products. We started with client projects and learned from the challenges businesses faced every day.</p>
            <p>From websites and mobile apps, our work has grown to include ecommerce, SaaS and AI automation. We are bootstrapped and focused on building through meaningful work and long-term relationships.</p>
          </div>
          <div>
            <h2>What we do</h2>
            <p>We bring design and engineering together to build custom websites, web and mobile applications, ecommerce platforms, SaaS products and AI-powered solutions.</p>
            <p>Our aim is simple: make technology work for your business, from the first idea to launch.</p>
            <a className="about-story-link" href="/portfolio">Explore our work</a>
          </div>
        </section>
        <section className="about-process">
          <h2>How we work</h2>
          <div className="about-process-grid">
            {approach.map(([title,description]) => <article key={title}><h3>{title}</h3><p>{description}</p></article>)}
          </div>
        </section>
        <section className="about-new-end">
          <div><h2>Have a project in mind?</h2><p>Tell us what you want to build.</p></div>
          <a href="/contact" className="motion-primary motion-press">Get in touch</a>
        </section>
      </div>
    </main>
    <Footer/>
  </div>
);
