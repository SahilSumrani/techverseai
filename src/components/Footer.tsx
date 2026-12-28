import React from 'react';
import { RefractedText } from './refracted-text';
import './Footer.css';

const FooterLink: React.FC<{ href: string; children: React.ReactNode; external?: boolean }> = ({ href, children, external = false }) => (
  <a
    href={href}
    className="relative inline-flex items-center overflow-hidden pb-[3px] text-sm font-medium leading-[1.5] tracking-[-0.006em] text-white/70 transition-colors hover:text-white after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-right after:scale-x-0 after:bg-white/70 after:transition-transform after:duration-300 hover:after:origin-left hover:after:scale-x-100"
    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
  >
    {children}
  </a>
);

const FooterColumn: React.FC<{ title: string; children: React.ReactNode; description?: string }> = ({ title, children, description }) => (
  <nav aria-label={title} className="min-w-0">
    <h2 className="m-0 max-w-none text-xs font-semibold uppercase leading-[1.4] tracking-[0.12em] text-white/45">{title}</h2>
    <ul className="mt-[18px] flex list-none flex-col items-start gap-[10px] p-0">{children}</ul>
    {description && <p className="mt-4 max-w-[220px] text-[13px] leading-[1.6] text-white/55">{description}</p>}
  </nav>
);

export const Footer: React.FC = () => (
  <>
    <footer className="footer-gradient mx-2 mb-2 w-auto overflow-hidden rounded-[14px] border border-white/10 bg-[#08090b] text-white" style={{ fontFamily: 'Matter, sans-serif' }}>
      <div aria-hidden="true" className="footer-gradient-glow" />
      <div className="relative z-[1] mx-auto max-w-[1440px] px-5 pb-8 pt-12 sm:px-8 sm:pt-16 lg:px-10">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 min-[821px]:grid-cols-4 min-[821px]:gap-x-10">
          <div className="space-y-8">
            <FooterColumn title="Techverse AI">
              <li><FooterLink href="/portfolio">Work</FooterLink></li>
              <li><FooterLink href="/about-us">About</FooterLink></li>
              <li><FooterLink href="/#services">Services</FooterLink></li>
              <li><FooterLink href="/#faq">FAQs</FooterLink></li>
            </FooterColumn>
            <FooterColumn title="Product">
              <li><FooterLink href="/#services">Development services</FooterLink></li>
              <li><FooterLink href="/#services">Custom websites and apps</FooterLink></li>
              <li><FooterLink href="/#services">SaaS products</FooterLink></li>
              <li><FooterLink href="/contact">Discuss an AI project</FooterLink></li>
            </FooterColumn>
          </div>

          <div className="space-y-8">
            <FooterColumn title="Brand and launch">
              <li><FooterLink href="/#services">Ecommerce stores</FooterLink></li>
              <li><FooterLink href="/#services">Brand identity</FooterLink></li>
              <li><FooterLink href="/#services">Launch-ready products</FooterLink></li>
              <li><FooterLink href="/contact">Project launch support</FooterLink></li>
            </FooterColumn>
            <FooterColumn title="Industries">
              <li><FooterLink href="/customized">Startups</FooterLink></li>
              <li><FooterLink href="/about-us">Growing businesses</FooterLink></li>
              <li><FooterLink external href="https://universityupdates.co.in/">Education</FooterLink></li>
              <li><FooterLink external href="https://dyusolar.com/">Clean energy</FooterLink></li>
            </FooterColumn>
          </div>

          <FooterColumn title="Tools">
            <li><FooterLink href="/#services">SaaS products</FooterLink></li>
            <li><FooterLink href="/#tech-stack">Technology stack</FooterLink></li>
            <li><FooterLink href="/#how-it-works">How it works</FooterLink></li>
            <li><FooterLink href="/contact">Get a project estimate</FooterLink></li>
          </FooterColumn>

          <div className="space-y-8">
            <FooterColumn title="Contact" description="Web, mobile and AI products for businesses in Delhi NCR and across India.">
              <li><FooterLink href="/book-a-call">Book a call</FooterLink></li>
              <li><FooterLink href="mailto:contact@techverseai.tech">Send a message</FooterLink></li>
              <li><FooterLink href="mailto:contact@techverseai.tech">contact@techverseai.tech</FooterLink></li>
            </FooterColumn>
            <FooterColumn title="Elsewhere">
              <li><FooterLink external href="https://www.instagram.com/techverseai00/">Instagram</FooterLink></li>
              <li><FooterLink external href="https://x.com/TechVerseAII">X</FooterLink></li>
              <li><FooterLink external href="https://www.linkedin.com/in/techverse-ai-digital-solution-37b998426/">LinkedIn</FooterLink></li>
            </FooterColumn>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-white/10 pt-5 text-[13px] leading-[1.5] tracking-[-0.006em] text-white/45">
          <span>&copy; {new Date().getFullYear()} Techverse AI</span>
          <nav aria-label="Legal" className="flex flex-wrap items-center gap-4">
            <FooterLink href="/terms">Terms</FooterLink>
            <FooterLink href="/privacy">Privacy</FooterLink>
            <FooterLink href="/refund">Refunds</FooterLink>
          </nav>
        </div>

        <div className="footer-refracted mt-12 text-center sm:mt-14">
          <RefractedText
            text="TECHVERSE"
            theme="dark"
            reveal
            stagger={0.55}
            liftDuration={1.75}
            ease="power4.out"
            beamFollowsLift={false}
            animateBeam
            openingDuration={6.9}
            duration={13.2}
            intensity={1.2}
            dispersion={1}
            colorIntensity={1}
            beamPosition={0.5}
            fixedBeam={false}
            paused={false}
            cursorMovesBeam={false}
            fontSize="clamp(48px, 11vw, 180px)"
            fontFamily="'ReactDrops Square Display', 'Arial Black', sans-serif"
            fontWeight={900}
            letterSpacing="normal"
            extraBold={2.25}
            fontHeight={80}
            cornerRounding={1}
          />
        </div>
      </div>
    </footer>
  </>
);
