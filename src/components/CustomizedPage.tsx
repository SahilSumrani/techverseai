import React, { useState } from 'react';
import { Navbar } from './Navbar';
import { TickerBanner } from './TickerBanner';
import { Footer } from './Footer';
import { FloatingActions } from './FloatingActions';

import { portfolioProjects, type ProjectCategory } from './portfolioProjects';

export const CustomizedPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'all' | ProjectCategory>('all');
  const projects = activeTab === 'all' ? portfolioProjects : portfolioProjects.filter(project => project.category === activeTab);

  return (
    <div className="min-h-screen bg-white text-gray-900 overflow-x-hidden selection:bg-black selection:text-white font-poppins">
      <FloatingActions />

      {/* Hero Container */}
      <div className="relative w-full flex flex-col bg-no-repeat bg-center bg-cover min-h-[70vh] sm:min-h-[75vh] md:min-h-screen" style={{ backgroundImage: "url('/common/Bg2.png')" }}>
        <Navbar />

        <div className="flex-1 flex flex-col justify-start pt-12 md:justify-center md:pt-0">
          <section className="flex flex-1 items-start md:items-center justify-start md:justify-center text-center px-4 sm:px-6 pt-12 sm:pt-14 md:pt-0 h-[70vh] sm:h-[75vh] md:h-screen">
            <div className="w-full">
              <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl text-gray-900 leading-snug sm:leading-tight font-medium" style={{ fontFamily: 'Matter, sans-serif' }}>
                Customized Development <br />From Scratch
              </h1>
              <p className="mt-4 sm:mt-6 text-sm sm:text-base md:text-lg text-gray-500/80 max-w-md sm:max-w-xl md:max-w-2xl mx-auto">
                We transform your unique ideas into powerful, scalable applications. Our team crafts tailor-made software solutions designed specifically for your business needs, from the first line of code to the final launch.
              </p>
            </div>
          </section>
        </div>

        {/* Floating Side Objects */}
        <img src="/common/object1.png" alt="Left Object" className="absolute top-20 left-2 w-14 sm:w-18 md:top-48 md:left-0 md:w-48 lg:top-48 lg:left-0 lg:w-64 float-animation pointer-events-none z-20" />
        <img src="/common/object2.png" alt="Right Object" className="absolute top-20 right-2 w-14 sm:w-18 md:top-20 md:right-0 md:w-48 lg:top-20 lg:right-0 lg:w-64 float-animation pointer-events-none z-20" />

        <TickerBanner />
      </div>

      {/* Projects Section */}
      <div className="w-full flex flex-col items-center text-center my-16 px-6">
        <div className="px-6 py-2 bg-white shadow-md rounded-full text-gray-600 text-sm font-medium border border-gray-100" style={{ fontFamily: 'Matter, sans-serif' }}>
          Projects
        </div>
        <h2 className="mt-6 text-center text-gray-900 text-3xl sm:text-5xl font-medium" style={{ fontFamily: 'Matter, sans-serif' }}>
          Our Top Projects
        </h2>

        {/* Tabs */}
        <div className="flex flex-wrap justify-center gap-3 mt-8" style={{ fontFamily: 'Matter, sans-serif' }}>
          {([['all', 'All projects'], ['websites', 'Websites'], ['applications', 'Applications']] as const).map(([value, label]) => (
            <button key={value} type="button" aria-pressed={activeTab === value} onClick={() => setActiveTab(value)}
              className={`px-4 sm:px-6 py-2 rounded-xl transition-all duration-300 transform ${activeTab === value
                ? 'bg-black text-white shadow-lg -translate-y-0.5'
                : 'bg-white text-gray-700 shadow-sm border border-gray-200 hover:shadow-md hover:-translate-y-0.5'}`}>
              {label}
            </button>
          ))}
        </div>

        {/* Project List */}
        <section className="mt-16 w-full max-w-7xl mx-auto px-4 md:px-12 space-y-20">
          {projects.map((project, idx) => (
            <div key={project.title} className="grid md:grid-cols-2 gap-12 items-center px-2 md:px-6">
              <div className={`flex justify-center p-4 rounded-2xl bg-gray-100 shadow-md ${idx % 2 === 0 ? 'md:order-1' : 'md:order-2'}`}>
                <img src={project.image} srcSet={`${project.image} 1000w`} sizes="(max-width: 768px) 90vw, 448px" width="1000" height={project.imageHeight} loading="lazy" decoding="async" alt={project.imageAlt} className="rounded-xl w-full max-w-lg object-contain hover:scale-[1.02] transition-transform duration-500" />
              </div>
              <div className={`rounded-xl text-left ${idx % 2 === 0 ? 'md:order-2' : 'md:order-1'}`}>
                <h3 className="text-2xl md:text-3xl text-gray-900 mb-6 text-center md:text-left font-medium" style={{ fontFamily: 'Matter, sans-serif' }}>
                  {project.title}
                </h3>
                {project.status && <p className="text-sm font-semibold text-blue-600 mb-4">{project.status}</p>}
                <ul className="space-y-3 mb-6">
                  {project.points.map((point, pIdx) => (
                    <li key={pIdx} className="flex items-start gap-3 text-gray-600 text-base md:text-lg">
                      <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-sm font-semibold text-gray-900 border border-gray-200">
                        {String(pIdx + 1).padStart(2, '0')}
                      </span>
                      <p className="flex-1">{point}</p>
                    </li>
                  ))}
                </ul>
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href={project.externalLink}
                  className="px-6 py-2 bg-black text-white rounded-xl shadow-md hover:bg-gray-800 transition-colors inline-flex items-center justify-center min-h-[44px]"
                  style={{ fontFamily: 'Matter, sans-serif' }}
                >
                  {project.status ? 'View product preview' : 'View Website'}
                </a>
              </div>
            </div>
          ))}
        </section>
      </div>

      <Footer />
    </div>
  );
};
