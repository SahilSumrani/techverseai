import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { portfolioProjects, type PortfolioProject } from './portfolioProjects';
import './homepage-motion.css';

const filters = [{ label: 'All projects', value: 'all' }, { label: 'Websites', value: 'websites' }, { label: 'Applications', value: 'applications' }] as const;
type Filter = typeof filters[number]['value'];

export const PortfolioSection: React.FC<{ standalone?: boolean }> = ({ standalone = false }) => {
  const [filter, setFilter] = useState<Filter>('all');
  const [selected, setSelected] = useState<PortfolioProject | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const totals = [portfolioProjects.length, portfolioProjects.filter(p => p.category === "websites").length, portfolioProjects.filter(p => p.category === "applications").length];
  const visibleProjects = standalone ? portfolioProjects : portfolioProjects.filter(p => p.title !== 'RTOShield');
  const items = visibleProjects.filter(p => filter === 'all' || p.category === filter);

  useEffect(() => {
    if (selected && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [selected]);

  const close = () => dialog.current?.close();
  const onClose = () => { setSelected(null); trigger.current?.focus(); };

  return (
    <section id="work" style={{ fontFamily: 'Matter, sans-serif' }} className={standalone ? "pt-12 pb-20 sm:pt-20 sm:pb-24 bg-white" : "py-16 sm:py-24 bg-white"}>
      {standalone ? <div className="portfolio-intro">
        <div><h1>Our Top Projects</h1><p>Custom websites and Android &amp; iOS apps we design and build from scratch — explore live websites and product previews.</p></div>
        <dl className="portfolio-counts" aria-label="Portfolio project counts">{["Projects", "Websites", "Apps"].map((name,i) => <div key={name}><dd>{totals[i]}</dd><dt>{name}</dt></div>)}</dl>
      </div> : <div className="max-w-4xl mx-auto text-center px-4">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl text-center text-gray-900 mb-4 px-2 leading-tight font-bold">Selected Project Work</h2>
        <p className="text-gray-600 text-center max-w-2xl mx-auto px-2 text-sm sm:text-base lg:text-lg mb-7">Explore our websites, digital products and application prototypes, with branded design showcases and live project links.</p>
      </div>}
      <div className="max-w-7xl 2xl:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="motion-filter" role="group" aria-label="Filter selected projects" style={{ '--filter-index': filters.findIndex(f => f.value === filter) } as React.CSSProperties}>
          <span className="motion-filter-indicator" aria-hidden="true" />
          {filters.map(f => <button key={f.value} type="button" aria-pressed={filter === f.value} onClick={() => setFilter(f.value)}>{standalone ? (f.value === "all" ? "All Work" : f.value === "applications" ? "Apps" : "Websites") : f.label}</button>)}
        </div>
        <p className="sr-only" role="status">{items.length} projects shown</p>
        <div className="grid gap-6 lg:gap-8 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
          {items.map(item => (
            <article key={item.title} className="bg-white rounded-2xl border border-gray-200/90 overflow-hidden flex flex-col">
              <button type="button" className="motion-detail" aria-label={'View details for ' + item.title} onClick={e => { trigger.current = e.currentTarget; setSelected(item); }}>
                <div className="w-full aspect-square overflow-hidden bg-gray-100">
                  <img alt={item.imageAlt} src={item.image} width="1000" height={item.imageHeight} decoding="async" loading="lazy" className="w-full h-full object-contain" />
                </div>
              </button>
              <div className="p-5 sm:p-6 flex flex-col flex-1">
                <span className="text-xs font-semibold text-blue-600 tracking-wide block mb-2">{item.tag}{item.status ? ' / ' + item.status : ''}</span>
                <h3 className="text-lg sm:text-xl font-bold mb-2 text-gray-900 leading-snug">{item.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed mb-5">{item.description}</p>
                <div className="flex items-center justify-between gap-3 border-t border-gray-100 pt-4 mt-auto">
                  <button type="button" className="text-sm font-semibold text-gray-900 hover:text-blue-600 underline underline-offset-4" onClick={e => { trigger.current = e.currentTarget; setSelected(item); }}>Project details</button>
                  <a target="_blank" rel="noopener noreferrer" href={item.externalLink} className="text-xs text-gray-600 hover:text-blue-600 underline underline-offset-4">{item.status ? 'Product preview' : 'Live preview'}</a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
      {!standalone && <div className="flex justify-center mt-10 sm:mt-14"><a href="/portfolio" className="motion-secondary motion-press">View all projects</a></div>}
      <dialog ref={dialog} className="motion-dialog" aria-labelledby="motion-project-title" onClose={onClose} onClick={e => { if (e.target === e.currentTarget) close(); }}>
        {selected && <div className="motion-dialog-grid">
          <button type="button" autoFocus aria-label="Close project details" className="motion-round motion-dialog-close motion-press" onClick={close}><X size={21} /></button>
          <img src={selected.image} alt={selected.imageAlt} width="1000" height={selected.imageHeight} />
          <div className="motion-dialog-info">
            <p className="text-sm text-blue-600 font-medium mb-2">{selected.tag}{selected.status ? ' / ' + selected.status : ''}</p>
            <h2 id="motion-project-title" className="text-3xl font-bold tracking-tight mb-3 pr-8">{selected.title}</h2>
            <p className="text-gray-600 leading-relaxed mb-5">{selected.description}</p>
            <ul className="list-disc pl-5 space-y-2 text-sm leading-relaxed text-gray-700 mb-6">{selected.points.map(point => <li key={point}>{point}</li>)}</ul>
            <a href={selected.externalLink} target="_blank" rel="noopener noreferrer" className="motion-primary motion-press">{selected.status ? 'Open product preview' : 'Open live project'}</a>
          </div>
        </div>}
      </dialog>
    </section>
  );
};
