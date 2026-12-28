import React from 'react';

interface PrimaryService {
  title: string;
  description: string;
  href: string;
  svgIcon: string;
  glowGradient: string;
}

interface SecondaryService {
  title: string;
  description: string;
  href: string;
}

const primaryServices: PrimaryService[] = [
  {
    title: 'Custom Websites & Web Apps', href: '/website-development-company-delhi/',
    description: 'Custom websites and web applications planned around your business requirements.',
    svgIcon: '/home/strategy.svg',
    glowGradient: 'from-emerald-200/70 via-teal-200/50 to-transparent'
  },
  {
    title: 'Mobile App Development', href: '/mobile-app-development-company-delhi/',
    description: 'Mobile app development for Android, iOS and Flutter projects.',
    svgIcon: '/home/app-development.svg',
    glowGradient: 'from-pink-200/70 via-rose-200/50 to-transparent'
  },
  {
    title: 'E-commerce & Shopify', href: '/shopify-development-company-delhi/',
    description: 'E-commerce website and Shopify development scoped to your store needs.',
    svgIcon: '/home/product-design.svg',
    glowGradient: 'from-yellow-200/70 via-amber-200/50 to-transparent'
  },
  {
    title: 'Prebuilt SaaS', href: '/prebuilt',
    description: 'Ready SaaS apps and websites, customised with your brand and content for the stated 48–72 hour delivery.',
    svgIcon: '/home/backend.svg',
    glowGradient: 'from-blue-200/70 via-indigo-200/50 to-transparent'
  }
];

const secondaryServices: SecondaryService[] = [
  { title: 'AI Agents & Voice Automation', href: '/ai-agent-development-company-india/', description: 'Intelligent calling agents, customer support assistants and appointment-booking workflows tailored to your business.' },
  { title: 'Business Workflow Automation', href: '/ai-automation-agency-india/', description: 'Automate repetitive tasks and connect your CRM, internal tools and business processes through practical integrations.' },
  { title: 'Custom SaaS & MVP Development', href: '/saas-development-company-india/', description: 'Build your product from idea to launch with custom SaaS platforms, dashboards and scalable MVPs.' },
  { title: 'UI/UX Design', href: '/ui-ux-design-services/', description: 'User research, wireframes, design systems and polished interfaces for web and mobile products.' },
  { title: 'SEO & AI Search Optimization', href: '/seo-ai-search-optimization/', description: 'Technical SEO, useful content and answer-focused optimization to improve discoverability across search and AI platforms.' },
  { title: 'AI Software & Chatbots', href: '/ai-chatbot-development-company-india/', description: 'AI software and AI chatbot development, with project capabilities confirmed during scoping.' },
  { title: 'Branding', href: '/brand-identity-design-services/', description: 'Brand identity work for businesses and digital products.' }
];

export const ServicesGridSection: React.FC = () => {
  return (
    <section id="services" style={{ fontFamily: 'Matter, sans-serif' }} className="flow-root w-full mt-6 mb-20 sm:mt-8 sm:mb-28 bg-[#f7f7f7]">
      <div className="container mx-auto px-4 md:px-12 max-w-[1440px] 2xl:max-w-[1680px]">
        <div className="px-0 pt-6 pb-10 md:px-8 md:pt-10 md:pb-[80px] flex flex-col items-center gap-8 md:gap-12">
          
          {/* Section Title matching Lume Agency */}
          <h2 className="text-[32px] md:text-[48px] font-semibold leading-[1.2] text-black text-center">
            End-to-End Services
          </h2>

          <div className="flex flex-col gap-4 w-full">
            
            {/* Top 4 Featured Cards Grid with user SVGs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {primaryServices.map((card, idx) => (
                <div
                  key={idx}
                  className="service-card bg-white border-2 border-white rounded-2xl px-6 py-10 flex flex-col gap-6 hover:shadow-lg transition-all duration-300 relative overflow-hidden isolate group"
                >
                  <div className="bg-white rounded-full w-12 h-12 flex items-center justify-center shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.08)] relative z-10">
                    <img
                      src={card.svgIcon}
                      alt="" aria-hidden="true" width="24" height="24"
                      className="w-6 h-6 object-contain"
                    />
                  </div>
                  <div className="flex flex-col gap-2 relative z-10">
                    <h3 className="text-[22px] font-semibold leading-[1.2] text-black">
                      <a href={card.href} className="hover:text-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600">{card.title}</a>
                    </h3>
                    <p className="text-[14px] leading-[1.4] text-[#353535]">
                      {card.description}
                    </p>
                  </div>
                  {/* Subtle colorful glow gradient blur at bottom */}
                  <div className={`absolute -bottom-16 left-1/2 -translate-x-1/2 rotate-[-15deg] w-[280px] h-[170px] bg-gradient-to-t ${card.glowGradient} rounded-full blur-2xl opacity-75 -z-10 group-hover:opacity-100 transition-opacity duration-300`} />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
              {secondaryServices.map((card, idx) => (
                <div key={card.title} className={`service-card bg-white border-2 border-white rounded-[16px] px-6 sm:px-8 py-7 flex flex-col gap-2 ${idx < 2 || idx >= 5 ? "lg:col-span-3" : "lg:col-span-2"}`}>
                  <h3 className="text-[20px] font-semibold leading-[1.2] text-black"><a href={card.href} className="hover:text-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600">{card.title}</a></h3>
                  <p className="text-[14px] leading-[1.4] text-[#353535]">{card.description}</p>
                </div>
              ))}
            </div>

          </div>

          <a href="/services/" className="text-sm font-medium text-blue-700 underline underline-offset-4">Explore all development services</a>
          {/* CTA button matching Lume black pill style */}
          <a
            href="/contact"
            className="motion-press group inline-flex items-center justify-center gap-3 bg-black rounded-full px-8 py-4 text-white text-[17px] font-medium shadow-[0px_10px_25px_-5px_rgba(0,0,0,0.4)] hover:bg-[#1A1A1A] hover:shadow-[0px_15px_30px_-5px_rgba(0,0,0,0.5)] transition-all duration-300 cursor-pointer mt-4 min-h-[48px]"
          >
            <span>Start Your Project</span>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" className="transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-300">
              <path d="M6 14L14 6M14 6H8M14 6V12" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>

        </div>
      </div>
    </section>
  );
};
