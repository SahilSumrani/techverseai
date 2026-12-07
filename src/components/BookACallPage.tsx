import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, CalendarDays, Clock3, RotateCw, Video } from 'lucide-react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import './BookACallPage.css';
import { FloatingActions } from './FloatingActions';

const CALENDLY_URL = ((import.meta as ImportMeta & { env: Record<string, string | undefined> }).env.VITE_CALENDLY_URL)?.trim()
  || 'https://calendly.com/techverseai';
const CALENDLY_ORIGIN = 'https://calendly.com';
const CALENDLY_WIDGET_SCRIPT = 'https://assets.calendly.com/assets/external/widget.js';

declare global {
  interface Window {
    Calendly?: {
      initInlineWidget: (options: { url: string; parentElement: HTMLElement }) => void;
    };
  }
}

const getCalendlyUrl = (value: string): string | null => {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || (url.hostname !== 'calendly.com' && !url.hostname.endsWith('.calendly.com'))) return null;
    url.searchParams.set('embed_type', 'Inline');
    url.searchParams.set('hide_event_type_details', '1');
    url.searchParams.set('hide_gdpr_banner', '1');
    return url.toString();
  } catch {
    return null;
  }
};

const founders = [
  { name: 'Sujay Kumar', role: 'Founder', image: '/home/team1.png', position: 'object-top' },
  { name: 'Sahil Sumrani', role: 'Co-Founder & CTO', image: '/home/team2.png', position: 'object-[center_28%]' },
];

const agenda = [
  { title: 'Discuss your vision', body: 'Tell us about your business, your idea, and the challenges you want to solve.' },
  { title: 'Define the right strategy', body: 'Explore suitable solutions for websites, mobile apps, SaaS products, AI agents, and business automation. Discuss potential scope, technology, and timeline.' },
  { title: 'Create your next steps', body: 'Receive a clear direction for moving your project forward, without any obligation to proceed.' },
];

const loaderMessages = ['Preparing your booking experience', 'Checking available time slots', 'Almost ready'];

const CalendarLoader: React.FC<{ reducedMotion: boolean; ready: boolean }> = ({ reducedMotion, ready }) => {
  const [stage, setStage] = useState(0);
  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => setStage(current => (current + 1) % loaderMessages.length), 2200);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  return (
    <div className={`booking-loader${ready ? ' is-done' : ''}`} role="status" aria-live="polite" aria-atomic="true" aria-hidden={ready}>
      <div className="booking-loader-calendar" aria-hidden="true">
        <div className="booking-loader-head"><span /><span /><span /><span /></div>
        <div className="booking-loader-grid">
          {Array.from({ length: 21 }, (_, index) => <span key={index} style={{ animationDelay: `${(index % 7) * 95}ms` }} />)}
        </div>
        <span className="booking-loader-shimmer" />
      </div>
      <span className="booking-loader-copy">{loaderMessages[stage]}</span>
    </div>
  );
};

const CalendlyPanel: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => {
  const bookingUrl = useMemo(() => getCalendlyUrl(CALENDLY_URL), []);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const readyRef = useRef(false);
  const widgetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!bookingUrl || !widgetRef.current) return;
    const widget = widgetRef.current;
    widget.replaceChildren();
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== CALENDLY_ORIGIN || !event.data || typeof event.data !== 'object') return;
      const { event: calendlyEvent } = event.data as { event?: unknown };
      if (calendlyEvent === 'calendly.event_type_viewed' || calendlyEvent === 'calendly.profile_page_viewed') {
        readyRef.current = true;
        setReady(true);
        setFailed(false);
      }
      if (calendlyEvent === 'calendly.event_scheduled') {
        (window as Window & { dataLayer?: Array<Record<string, string>> }).dataLayer?.push({ event: 'discovery_call_booked', page_location: window.location.pathname });
      }
    };
    const revealWidget = () => {
      readyRef.current = true;
      setReady(true);
      setFailed(false);
    };
    window.addEventListener('message', onMessage);
    const timeout = window.setTimeout(() => {
      if (!readyRef.current) setFailed(true);
    }, 35000);
    let script = document.querySelector<HTMLScriptElement>(`script[src="${CALENDLY_WIDGET_SCRIPT}"]`);
    const initialize = () => {
      if (!window.Calendly || !widget.isConnected) return;
      window.Calendly.initInlineWidget({ url: bookingUrl, parentElement: widget });
      const observer = new MutationObserver(() => {
        const iframe = widget.querySelector('iframe');
        if (iframe) {
          observer.disconnect();
          iframe.addEventListener('load', revealWidget, { once: true });
        }
      });
      observer.observe(widget, { childList: true, subtree: true });
      const iframe = widget.querySelector('iframe');
      if (iframe) {
        observer.disconnect();
        iframe.addEventListener('load', revealWidget, { once: true });
      }
    };
    if (window.Calendly) initialize();
    else {
      if (!script) {
        script = document.createElement('script');
        script.src = CALENDLY_WIDGET_SCRIPT;
        script.async = true;
        document.head.appendChild(script);
      }
      script.addEventListener('load', initialize);
    }
    return () => {
      window.removeEventListener('message', onMessage);
      window.clearTimeout(timeout);
      script?.removeEventListener('load', initialize);
    };
  }, [attempt, bookingUrl]);

  const retry = () => {
    readyRef.current = false;
    setReady(false);
    setFailed(false);
    setAttempt(value => value + 1);
  };

  if (!bookingUrl) {
    return (
      <div className="booking-unavailable" role="status" aria-live="polite">
        <CalendarDays size={26} strokeWidth={1.6} aria-hidden="true" />
        <h3>Online booking is being set up</h3>
        <p>Contact us and we’ll help find a time for your discovery call.</p>
        <a className="booking-button" href="/contact">Contact Techverse AI <ArrowRight size={16} aria-hidden="true" /></a>
      </div>
    );
  }

  return (
    <div className="booking-calendar-frame">
      {!failed && <CalendarLoader ready={ready} reducedMotion={Boolean(reducedMotion)} />}
      {failed && (
        <div className="booking-error" role="alert">
          <CalendarDays size={26} strokeWidth={1.6} aria-hidden="true" />
          <h3>The calendar is taking longer than expected</h3>
          <p>Your booking link is still available, or you can contact us for help.</p>
          <div className="booking-error-actions">
            <button className="booking-button booking-button-secondary" type="button" onClick={retry}><RotateCw size={15} aria-hidden="true" /> Try again</button>
            <a className="booking-text-link" href={bookingUrl} target="_blank" rel="noopener noreferrer">Open Calendly <ArrowUpRight size={14} aria-hidden="true" /></a>
          </div>
        </div>
      )}
      <div
        key={attempt}
        ref={widgetRef}
        className={`calendly-inline-widget booking-calendly-widget${ready && !failed ? ' is-ready' : ''}`}
        data-url={bookingUrl}
        aria-label="Schedule a free 30-minute discovery call with Techverse AI"
      />
    </div>
  );
};

export const BookACallPage: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const motionProps = reducedMotion ? {} : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const } };

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-gray-900 selection:bg-black selection:text-white" style={{ fontFamily: 'Matter, sans-serif' }}>
      <header className="relative z-20"><Navbar /></header>
      <main id="main-content" className="booking-page mx-auto max-w-[1440px] px-5 pb-20 pt-6 sm:px-8 sm:pt-10 lg:px-10 lg:pb-28 lg:pt-12">
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1fr)] lg:gap-16 xl:gap-20">
          <section className="booking-story" aria-labelledby="booking-title">
            <motion.div {...motionProps}>
              <p className="booking-eyebrow"><span className="booking-eyebrow-dot" />BOOK A CALL</p>
              <div className="booking-info-badge" aria-label="Free, 30 minutes, Google Meet">
                <span><Video size={15} strokeWidth={1.8} aria-hidden="true" />Free</span>
                <i aria-hidden="true" />
                <span><Clock3 size={15} strokeWidth={1.8} aria-hidden="true" />30 minutes</span>
                <i aria-hidden="true" />
                <span>Google Meet</span>
              </div>
              <h1 className="booking-title" id="booking-title">
                <span className="booking-title-line"><span>Let’s build</span></span>
                <span className="booking-title-line booking-title-accent"><span>what’s next.</span></span>
              </h1>
              <p className="booking-description">Have an idea or a business challenge? Schedule a free discovery call with our team to explore your requirements, discuss the right technology, and create a clear roadmap for your project.</p>
              <div className="booking-founders">
                <div className="booking-avatars" aria-label="Sujay Kumar and Sahil Sumrani">
                  {founders.map(founder => <img key={founder.name} src={founder.image} alt={founder.name} width="52" height="52" className={founder.position} />)}
                </div>
                <div><p className="booking-founder-label">Meet our founding team</p><p className="booking-founder-names">Sujay Kumar <span>·</span> Sahil Sumrani</p></div>
              </div>
            </motion.div>

            <motion.ol
              className="booking-agenda"
              initial={reducedMotion ? false : 'hidden'}
              whileInView={reducedMotion ? undefined : 'visible'}
              viewport={{ once: true, amount: 0.16 }}
              variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.11, delayChildren: 0.08 } } }}
            >
              {agenda.map((step, index) => (
                <motion.li
                  key={step.title}
                  variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}
                  transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                  className="booking-agenda-step"
                >
                  <span className="booking-agenda-number">0{index + 1}</span>
                  <div><h2>{step.title}</h2><p>{step.body}</p></div>
                </motion.li>
              ))}
            </motion.ol>
          </section>

          <motion.section className="booking-panel" aria-labelledby="booking-panel-title" {...(reducedMotion ? {} : { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] as const } })}>
            <div className="booking-panel-heading">
              <div><p className="booking-eyebrow booking-eyebrow-small">LIVE SCHEDULING</p><h2 id="booking-panel-title">Choose a date &amp; time</h2></div>
              <span className="booking-live-badge"><span />Live availability · 30 min · Free</span>
            </div>
            <CalendlyPanel reducedMotion={Boolean(reducedMotion)} />
            <p className="booking-direct-link">
              Calendar not loading?{' '}
              {getCalendlyUrl(CALENDLY_URL)
                ? <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer">Book directly on Calendly <ArrowUpRight size={14} aria-hidden="true" /></a>
                : <a href="/contact">Contact us <ArrowUpRight size={14} aria-hidden="true" /></a>}
            </p>
          </motion.section>
        </div>
      </main>
      <Footer />
    </div>
  );
};
