import React, { useRef, useState } from 'react';

export const Navbar: React.FC<{ motionPreview?: boolean }> = ({ motionPreview = false }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const desktop = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState({ left: 0, top: 0, width: 0, visible: false });
  const moveIndicator = (event: React.MouseEvent<HTMLAnchorElement> | React.FocusEvent<HTMLAnchorElement>) => {
    if (!motionPreview || !desktop.current) return;
    const link = event.currentTarget.getBoundingClientRect();
    const nav = desktop.current.getBoundingClientRect();
    setIndicator({ left: link.left - nav.left, top: link.bottom - nav.top + 6, width: link.width, visible: true });
  };
  const clearIndicator = () => setIndicator(prev => ({ ...prev, visible: false }));
  const motionProps = motionPreview ? { onMouseEnter: moveIndicator, onFocus: moveIndicator, onBlur: clearIndicator } : {};
  return (
    <nav className="relative flex w-full justify-center items-center py-3 bg-transparent z-40" style={{ fontFamily: 'Matter, sans-serif' }}>
      {/* Desktop Navigation Pill - Thicker Bar with Prominent Logo */}
      <div ref={desktop} onMouseLeave={clearIndicator} className="relative hidden md:grid grid-cols-3 items-center rounded-full px-8 py-2 border border-gray-200 min-w-[720px] max-w-[850px] xl:w-[min(82vw,1040px)] xl:max-w-[1040px] bg-white/95 backdrop-blur-md shadow-md h-20 overflow-hidden">
        {motionPreview && <span aria-hidden="true" className="motion-nav-indicator" style={{ transform: `translate(${indicator.left}px,${indicator.top}px)`, width: indicator.width, opacity: indicator.visible ? 1 : 0 }} />}
        <div className="flex justify-center items-center space-x-8">
          <a {...motionProps} className="hover:text-blue-600 font-medium text-base text-gray-800 transition-colors" href="/#services">Services</a>
          <a {...motionProps} className="hover:text-blue-600 font-medium text-base text-gray-800 transition-colors" href="/portfolio">Portfolio</a>
        </div>
        <div className="flex justify-center items-center">
          <a href="/" className="flex items-center justify-center transition-transform hover:scale-105">
            <img
              src="/logo.png"
              alt="Techverse Logo"
              width="80"
              height="80"
              decoding="async"
              className="h-16 w-auto max-w-[340px] object-contain scale-[1.8]"
            />
          </a>
        </div>
        <div className="flex justify-center items-center space-x-8">
          <a {...motionProps} className="hover:text-blue-600 font-medium text-base text-gray-800 transition-colors" href="/about-us">About Us</a>
          <a {...motionProps} className="hover:text-blue-600 font-medium text-base text-gray-800 transition-colors" href="/contact">Contact Us</a>
        </div>
      </div>

      {/* Mobile Header Bar - Prominent Mobile Logo */}
      <div className="flex md:hidden w-[92%] max-w-[420px] justify-between items-center px-4 sm:px-5 py-1 border border-gray-200 rounded-full bg-white/95 backdrop-blur-md shadow-sm z-50 h-14">
        <a href="/" className="flex items-center">
          <img
            src="/logo.png"
            alt="Techverse Logo"
            width="80"
            height="80"
            decoding="async"
            className="h-12 w-auto max-w-[280px] object-contain scale-[2.3] origin-left"
          />
        </a>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 text-gray-700 hover:text-black focus:outline-none min-w-[48px] min-h-[48px] inline-flex items-center justify-center"
          aria-label="Toggle Navigation Menu" aria-expanded={mobileMenuOpen} aria-controls="mobile-nav-menu"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-menu"
            aria-hidden="true"
          >
            <path d="M4 5h16"></path>
            <path d="M4 12h16"></path>
            <path d="M4 19h16"></path>
          </svg>
        </button>
      </div>

      {/* Mobile Menu Overlay Drawer */}
      <div
        id="mobile-nav-menu" aria-hidden={!mobileMenuOpen} className={`absolute top-20 left-1/2 -translate-x-1/2 w-[90%] bg-white border border-gray-200 rounded-xl shadow-md flex flex-col items-center py-6 space-y-6 md:hidden z-40 transition-all duration-300 ease-out ${
          mobileMenuOpen ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto' : 'opacity-0 -translate-y-4 scale-95 pointer-events-none invisible'
        }`}
      >
        <a className="hover:text-blue-600 font-medium text-base" href="/#services" onClick={() => setMobileMenuOpen(false)}>Services</a>
        <a className="hover:text-blue-600 font-medium text-base" href="/portfolio" onClick={() => setMobileMenuOpen(false)}>Portfolio</a>
        <a className="hover:text-blue-600 font-medium text-base" href="/about-us" onClick={() => setMobileMenuOpen(false)}>About Us</a>
        <a className="hover:text-blue-600 font-medium text-base" href="/contact" onClick={() => setMobileMenuOpen(false)}>Contact Us</a>
      </div>
    </nav>
  );
};
