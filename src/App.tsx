import React, { useState, useEffect, Suspense, lazy } from 'react';
import { FloatingActions } from './components/FloatingActions';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ServicesGridSection } from './components/ServicesGridSection';
import { PortfolioSection } from './components/PortfolioSection';
import { ProcessSection } from './components/ProcessSection';
import { AboutSection } from './components/AboutSection';
import { TickerBanner } from './components/TickerBanner';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import './components/service-pages.css';

// Dynamic Page imports for Code Splitting (Reduces Unused JS by ~45%)
const ServicePages = lazy(() => import('./components/ServicePages').then(m => ({ default: m.ServicePages })));
const PortfolioPage = lazy(() => import('./components/PortfolioPage').then(m => ({ default: m.PortfolioPage })));
const CustomizedPage = lazy(() => import('./components/CustomizedPage').then(m => ({ default: m.CustomizedPage })));
const PrebuiltPage = lazy(() => import('./components/PrebuiltPage').then(m => ({ default: m.PrebuiltPage })));
const ContactPage = lazy(() => import('./components/ContactPage').then(m => ({ default: m.ContactPage })));
const BookACallPage = lazy(() => import('./components/BookACallPage').then(m => ({ default: m.BookACallPage })));
const AboutPage = lazy(() => import('./components/AboutPage').then(m => ({ default: m.AboutPage })));
const TermsPage = lazy(() => import('./components/TermsPage').then(m => ({ default: m.TermsPage })));
const PrivacyPage = lazy(() => import('./components/PrivacyPage').then(m => ({ default: m.PrivacyPage })));
const RefundPage = lazy(() => import('./components/RefundPage').then(m => ({ default: m.RefundPage })));
const AdminPage = lazy(() => import('./components/AdminPage').then(m => ({ default: m.AdminPage })));
const AdminClerkGate = lazy(() => import('./components/AdminClerkGate').then(m => ({ default: m.AdminClerkGate })));
const EmployeePortal = lazy(() => import('./components/EmployeePortal').then(m => ({ default: m.EmployeePortal })));

export const HomePage: React.FC = () => (
  <div className="relative">
    <header id="top" className="w-full bg-cover bg-center relative" style={{ backgroundImage: "url('/common/Bg2.webp')" }}>
      <Navbar motionPreview />
    </header>
    <main id="main-content">
      <div className="w-full bg-cover bg-center relative overflow-hidden" style={{ backgroundImage: "url('/common/Bg2.webp')" }}>
        <img src="/common/Bg2.webp" alt="" aria-hidden="true" fetchPriority="high" decoding="async" className="absolute inset-0 w-full h-full object-cover pointer-events-none -z-10" />
        <HeroSection />
      </div>
      <ServicesGridSection />
      <PortfolioSection />
      <ProcessSection />
      <TickerBanner />
      <FaqSection />
    </main>
    <Footer />
  </div>
);

export const App: React.FC = () => {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname.replace(/\/$/, '') || '/');
  const prerenderedPaths = new Set(["/services/", "/website-development-company-delhi/", "/website-development-cost-delhi/", "/mobile-app-development-company-delhi/", "/shopify-development-company-delhi/", "/flutter-app-development-company-india/", "/ai-chatbot-development-company-india/", "/saas-development-company-india/", "/app-development-cost-india/", "/ai-agent-development-company-india/", "/ai-automation-agency-india/", "/ui-ux-design-services/", "/seo-ai-search-optimization/", "/brand-identity-design-services/", "/services", "/website-development-company-delhi", "/website-development-cost-delhi", "/mobile-app-development-company-delhi", "/shopify-development-company-delhi", "/flutter-app-development-company-india", "/ai-chatbot-development-company-india", "/saas-development-company-india", "/app-development-cost-india", "/ai-agent-development-company-india", "/ai-automation-agency-india", "/ui-ux-design-services", "/seo-ai-search-optimization", "/brand-identity-design-services", "/", "/prebuilt", "/portfolio", "/customized", "/about-us", "/contact", "/book-a-call", "/terms", "/privacy", "/refund"]);

  const isServicePath = (path: string) => path !== '/' && prerenderedPaths.has(path + '/');

  useEffect(() => {
    const scrollToLocation = () => {
      const hash = window.location.hash.slice(1);
      if (!hash) { window.scrollTo(0, 0); return; }
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
        const section = document.getElementById(decodeURIComponent(hash));
        section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }));
    };
    const updateTitle = (path: string) => {
      if (isServicePath(path)) return; // Keep the prerendered service document title.
      if (path === '/prebuilt') {
        document.title = 'Prebuilt SaaS Delivery in 48–72 Hours | Techverse AI';
      } else if (path === '/portfolio' || path === '/portfolio/') {
        document.title = 'Portfolio | Techverse AI';
      } else if (path === '/customized') {
        document.title = 'Custom Web and App Development | Techverse AI';
      } else if (path === '/about-us') {
        document.title = 'About Techverse AI | Delhi Development Agency';
      } else if (path === '/contact') {
        document.title = 'Contact Techverse AI | Project Enquiries';
      } else if (path === '/book-a-call') {
        document.title = 'Book a Free Discovery Call | Techverse AI';
      } else if (path === '/privacy') {
        document.title = 'Privacy Policy | Techverse AI';
      } else if (path === '/terms') {
        document.title = 'Terms & Conditions | Techverse AI';
      } else if (path === '/refund') {
        document.title = 'Refund and Cancellation Policy | Techverse AI';
      } else if (/^\/admin(?:\/[^/]+)?\/?$/.test(path) || path === '/admindashboard') {
        document.title = 'Admin Portal | Techverse AI';
      } else if (/^\/employee(?:\/[^/]+)?\/?$/.test(path)) {
        document.title = 'Team Workspace | TechVerse AI';
      } else if (path === '/') {
        document.title = 'Web Development & AI Automation Agency in Delhi | Techverse AI';
      } else {
        document.title = 'AI Consulting & Development Company in Delhi | Techverse AI';
      }
    };

    updateTitle(pathname);

    const handlePopState = () => {
      const newPath = window.location.pathname.replace(/\/$/, '') || '/';
      setPathname(newPath);
      updateTitle(newPath);
      scrollToLocation();
    };

    const handleClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('a');
      if (target) {
        const href = target.getAttribute('href');
        if (href && href.startsWith('/') && !href.startsWith('//')) {
          if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || target.getAttribute("target") === "_blank" || target.hasAttribute("download")) return;
          const url = new URL(href, window.location.origin);
          if (prerenderedPaths.has(url.pathname)) return;
          e.preventDefault();
          window.history.pushState({}, '', href);
          setPathname(href);
          updateTitle(href);
          scrollToLocation();
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    document.addEventListener('click', handleClick);
    if (window.location.hash) scrollToLocation();

    return () => {
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('click', handleClick);
    };
  }, [pathname]);

  const renderContent = () => {
    const adminMatch = pathname.match(/^\/(?:admin|admindashboard)(?:\/([^/]+))?\/?$/);
    if (adminMatch) return <AdminClerkGate portal="admin" username={adminMatch[1] ? decodeURIComponent(adminMatch[1]) : undefined}><AdminPage /></AdminClerkGate>;
    const employeeMatch = pathname.match(/^\/employee(?:\/([^/]+))?\/?$/);
    if (employeeMatch) return <AdminClerkGate portal="employee" username={employeeMatch[1] ? decodeURIComponent(employeeMatch[1]) : undefined}><EmployeePortal /></AdminClerkGate>;
    if (pathname === '/terms') return <TermsPage />;
    if (pathname === '/privacy') return <PrivacyPage />;
    if (pathname === '/refund') return <RefundPage />;
    if (pathname === '/portfolio' || pathname === '/portfolio/') return <PortfolioPage />;
    if (pathname === '/customized') return <CustomizedPage />;
    if (pathname === '/prebuilt') return <PrebuiltPage />;
    if (pathname === '/contact') return <ContactPage />;
    if (pathname === '/book-a-call') return <BookACallPage />;
    if (pathname === '/about-us') return <AboutPage />;
    if (isServicePath(pathname)) return <ServicePages slug={pathname.slice(1)} />;

    return <HomePage />;
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 overflow-x-hidden selection:bg-black selection:text-white">
      {!/^\/(?:admin|admindashboard|employee)(?:\/[^/]+)?\/?$/.test(pathname) && <FloatingActions hasBottomDock={pathname === '/'} hideInstagram={pathname === '/contact' || pathname === '/contact/'} />}
      <Suspense fallback={<div className="min-h-screen bg-white" />}>
        {renderContent()}
      </Suspense>
    </div>
  );
};

export default App;
