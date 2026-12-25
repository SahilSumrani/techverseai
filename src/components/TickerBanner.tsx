import React from 'react';
import './TickerBanner.css';

export const TickerBanner: React.FC = () => (
  <nav aria-label="Explore Techverse" className="ticker-banner bg-[#09152b]">
    <a href="/#services" aria-label="Explore Techverse services" className="block overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500">
      <span className="ticker-banner-track" aria-hidden="true">
        {Array.from({ length: 12 }, (_, index) => <img key={index} src="/brand/techverse-banner.webp" alt="" width={1000} height={118} loading="lazy" />)}
      </span>
    </a>
  </nav>
);
