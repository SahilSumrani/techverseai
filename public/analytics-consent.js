(() => {
  'use strict';
  const tag = document.currentScript;
  const id = tag?.dataset.measurementId;
  const canonical = document.querySelector('link[rel="canonical"]');
  const normalize = (path) => path.replace(/\/$/, '') || '/';
  if (!/^G-[A-Z0-9]+$/.test(id || '') || location.hostname !== 'www.techverseai.in' ||
      !canonical || normalize(new URL(canonical.href).pathname) !== normalize(location.pathname)) return;
  const key = 'techverse-analytics-consent-v1';
  let choice = null;
  try { choice = localStorage.getItem(key); } catch {}
  let active = false, tagLoaded = false;
  const safePage = () => location.origin + location.pathname;
  const safeReferrer = () => { try { return document.referrer ? new URL(document.referrer).origin + '/' : ''; } catch { return ''; } };
  const track = (name, params = {}) => {
    if (active && typeof window.gtag === 'function') window.gtag('event', name, { ...params, page_location: safePage() });
  };
  function start() {
    if (active) return;
    active = true;
    window['ga-disable-' + id] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: safePage(), page_referrer: safeReferrer() });
    track('page_view', { page_title: document.title, page_referrer: safeReferrer() });
    if (tagLoaded) return;
    tagLoaded = true;
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.append(s);
  }
  function stop() {
    active = false;
    window['ga-disable-' + id] = true;
    // Remove first-party GA cookies on this site when consent is withdrawn.
    for (const entry of document.cookie.split(';')) {
      const name = entry.trim().split('=')[0];
      if (!/^_ga(?:_|$)/.test(name)) continue;
      for (const domain of ['', '; Domain=www.techverseai.in', '; Domain=.techverseai.in']) {
        document.cookie = name + '=; Max-Age=0; Path=/' + domain + '; Secure; SameSite=Lax';
      }
    }
  }
  let panel;
  function choose(value) {
    choice = value;
    try { localStorage.setItem(key, value); } catch {}
    if (value === 'granted') start(); else stop();
    panel?.remove();
    panel = null;
  }
  function show() {
    if (panel) return;
    panel = document.createElement('section');
    panel.className = 'tv-analytics-consent';
    panel.setAttribute('aria-label', 'Analytics preferences');
    panel.innerHTML = '<div><strong>We use cookies</strong><p>We use optional analytics cookies to understand how our website is used and improve your browsing experience. You can manage your preferences in our <a href="/privacy#analytics-preferences">Privacy Policy</a>.</p></div><div class="tv-analytics-actions"><button type="button" data-choice="denied">Decline</button><button type="button" data-choice="granted">Allow analytics</button></div>';
    panel.addEventListener('click', event => {
      const button = event.target.closest('button[data-choice]');
      if (button) choose(button.dataset.choice);
    });
    document.body.append(panel);
  }
  if (choice === 'granted') start(); else if (choice !== 'denied') show();
  document.addEventListener('click', event => {
    if (event.target.closest('[data-analytics-preferences]')) { show(); return; }
    const a = event.target.closest('a[href]');
    if (!a || !active) return;
    let url;
    try { url = new URL(a.href); } catch { return; }
    if (url.hostname === 'wa.me' || url.hostname === 'api.whatsapp.com') track('whatsapp_click');
    else if (url.protocol === 'tel:') track('click_to_call');
    else if (url.origin === location.origin && normalize(url.pathname) === '/contact' && !a.closest('footer,nav')) track('quote_click');
    else if (url.origin === location.origin && normalize(url.pathname) === '/book-a-call' && !a.closest('footer,nav')) track('book_call_click');
  });
  document.addEventListener('techverse:analytics', event => {
    if (event.detail === 'enquiry_form_submit') track('generate_lead', { method: 'contact_form' });
    if (event.detail === 'discovery_call_booked') track('discovery_call_booked');
  });
})();
