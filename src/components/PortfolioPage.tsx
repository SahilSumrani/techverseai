import React from 'react';
import { Navbar } from './Navbar';
import { PortfolioSection } from './PortfolioSection';
import { Footer } from './Footer';

export const PortfolioPage: React.FC = () => (
  <div className="min-h-screen bg-white text-gray-900">
    <header className="relative bg-white"><Navbar motionPreview /></header>
    <main id="main-content"><PortfolioSection standalone /></main>
    <Footer />
  </div>
);
