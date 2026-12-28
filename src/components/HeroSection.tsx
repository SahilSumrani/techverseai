import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { portfolioProjects } from './portfolioProjects';
import './homepage-motion.css';

const order = ['Dyu Solar', 'CYCLEN', 'Vinayak Jyotish', 'RTOShield', 'CareerVerse AI', 'Pratham Agenda News', 'University Updates'];
const projects = order.map(name => portfolioProjects.find(p => p.title === name)!);
const wrap = (n: number) => (n + projects.length) % projects.length;

export const HeroSection: React.FC = () => {
  const [current, setCurrent] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const project = projects[current];
  const step = (delta: number) => setCurrent(i => wrap(i + delta));

  return (
    <section className="motion-hero font-poppins w-full relative">
      <div className="motion-hero-layout mx-auto max-w-[1440px] 2xl:max-w-[1680px]">
        <div className="motion-hero-copy">
          <a className="motion-story" href="/about-us#bootstrapped">Independent studio, built for growth <span>Our story</span></a>
          <h1 className="motion-headline"><span>Web, app &amp; AI development</span><span>for growing businesses.</span></h1>
          <p>Techverse AI builds custom websites, mobile apps, ecommerce, SaaS and AI software for businesses in Delhi NCR and across India.</p>
          <div className="motion-hero-actions">
            <a className="motion-primary motion-press" href="/#work">Explore our work</a>
            <a className="motion-secondary motion-press" href="/book-a-call">Book a demo</a>
          </div>
        </div>
        <div className="motion-gallery" aria-label="Featured projects" role="region"
          onKeyDown={e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); } }}>
          <div className="motion-gallery-stage"
            onTouchStart={e => { touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
            onTouchEnd={e => { const start = touchStart.current; touchStart.current = null; if (!start) return; const x = e.changedTouches[0].clientX - start.x, y = e.changedTouches[0].clientY - start.y; if (Math.abs(x) > 42 && Math.abs(x) > Math.abs(y)) step(x < 0 ? 1 : -1); }}
            onTouchCancel={() => { touchStart.current = null; }}>
            {projects.map((p, i) => {
              const offset = wrap(i - current);
              const position = offset === 0 ? 'center' : offset === 1 ? 'right' : offset === projects.length - 1 ? 'left' : 'hidden';
              return <div className={`motion-gallery-item motion-gallery-${position}`} key={p.title} aria-hidden={position !== 'center'}>
                <img src={p.image} alt={position === 'center' ? p.imageAlt : ''} width="1000" height="1000" fetchPriority={i === 0 ? 'high' : 'auto'} loading={i < 3 || i === projects.length - 1 ? 'eager' : 'lazy'} decoding="async" />
              </div>;
            })}
          </div>
          <div className="motion-gallery-caption">
            <div aria-live="polite" aria-atomic="true"><span className="motion-gallery-category">{project.tag}{project.status ? ' / ' + project.status : ''}</span><h2>{project.title}</h2></div>
            <div className="motion-gallery-controls">
              <span aria-hidden="true">{String(current + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</span>
              <button type="button" aria-label="Previous featured project" className="motion-round motion-press" onClick={() => step(-1)}><ChevronLeft size={20} /></button>
              <button type="button" aria-label="Next featured project" className="motion-round motion-press" onClick={() => step(1)}><ChevronRight size={20} /></button>
            </div>
          </div>
          <a className="motion-gallery-link" href={project.externalLink} target="_blank" rel="noopener noreferrer">View {project.status ? 'product preview' : 'live project'}</a>
        </div>
      </div>
    </section>
  );
};
