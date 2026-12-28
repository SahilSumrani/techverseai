import React from 'react';
import {Instagram, Linkedin} from 'lucide-react';
import './Footer.css';

const FooterLink: React.FC<{href:string;children:React.ReactNode;external?:boolean}> = ({href,children,external=false}) => (
  <a href={href} className="studio-footer-link" {...(external?{target:'_blank',rel:'noopener noreferrer'}:{})}>{children}</a>
);
const FooterColumn: React.FC<{title:string;children:React.ReactNode}> = ({title,children}) => (
  <nav aria-label={title} className="studio-footer-column"><h2>{title}</h2><ul>{children}</ul></nav>
);
export const Footer: React.FC = () => (
  <footer className="studio-footer">
    <div className="studio-footer-inner">
      <div className="studio-footer-grid">
        <div className="studio-footer-brand">
          <a href="/" className="studio-footer-name" aria-label="Techverse AI home"><img src="/logo.png" alt="Techverse Logo" width="160" height="160" decoding="async" /></a>
          <p>Custom websites, mobile apps, SaaS and AI automation for businesses in Delhi NCR and across India.</p>
          <a className="studio-footer-email" href="mailto:contact@techverseai.tech">contact@techverseai.tech</a>
          <div className="studio-footer-social" aria-label="Social media">
            <a href="https://www.instagram.com/techverseai00/" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Instagram size={19}/></a>
            <a href="https://www.linkedin.com/in/techverse-ai-digital-solution-37b998426/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Linkedin size={19}/></a>
            <a href="https://x.com/TechVerseAII" target="_blank" rel="noopener noreferrer" aria-label="X"><svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23.2 22H17l-4.9-7.1L5.9 22H2.8l7.4-8.5L2.4 2h6.4l4.4 6.4L18.9 2Zm-1.1 18h1.7L7.9 4H6.1l11.7 16Z"/></svg></a>
          </div>
        </div>
        <FooterColumn title="Explore">
          <li><FooterLink href="/#services">Services</FooterLink></li>
          <li><FooterLink href="/portfolio">Portfolio</FooterLink></li>
          <li><FooterLink href="/about-us">About us</FooterLink></li>
          <li><FooterLink href="/contact">Contact us</FooterLink></li>
        </FooterColumn>
        <FooterColumn title="Solutions">
          <li><FooterLink href="/customized">Custom development</FooterLink></li>
          <li><FooterLink href="/prebuilt">Prebuilt SaaS</FooterLink></li>
          <li><FooterLink href="/#how-it-works">Our process</FooterLink></li>
          <li><FooterLink href="/#faq">FAQs</FooterLink></li>
        </FooterColumn>
        <FooterColumn title="Legal">
          <li><FooterLink href="/terms">Terms & Conditions</FooterLink></li>
          <li><FooterLink href="/privacy">Privacy Policy</FooterLink></li>
          <li><FooterLink href="/refund">Refund Policy</FooterLink></li>
        </FooterColumn>
      </div>
      <div className="studio-footer-bottom"><span>© {new Date().getFullYear()} Techverse AI</span><span>New Delhi, India</span></div>
    </div>
  </footer>
);
