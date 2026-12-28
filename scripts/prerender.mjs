import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const origin = 'https://www.techverseai.in';
const builtIndex = await readFile('dist/index.html', 'utf8');
const appBundle = builtIndex.match(/<script[^>]+src="\/assets\/([^"]+\.js)"/)?.[1];
const appStyles = builtIndex.match(/href="\/assets\/([^"]+\.css)"/)?.[1];
if (!appBundle || !appStyles) throw new Error('Missing Vite entry assets');
const serviceIndex = '/services/';
const contact = '/contact';
const {services,extraSections,finalSections,supplementarySections,serviceIndexInfo,extraFaqs,relatedPriorityLinks} = JSON.parse(await readFile('src/data/serviceContent.json','utf8'));
const css = `:root{font-family:Inter,Arial,sans-serif;color:#171717;background:#fff}*{box-sizing:border-box}body{margin:0;font-size:17px;line-height:1.7}header,main,footer{max-width:1080px;margin:auto;padding:24px}header{display:flex;align-items:center;justify-content:space-between;gap:20px;border-bottom:1px solid #eee}header a,footer a,main a,.legacy-related a{color:#155eef}header{padding-block:8px}.seo-logo{width:116px;height:62px;object-fit:cover;display:block}header nav a{color:#334155;text-decoration:none;font-weight:600}header nav a:hover{color:#155eef}h1{letter-spacing:-.04em}main p{color:#475569}.cta{color:white!important}nav{display:flex;flex-wrap:wrap;gap:16px}a{min-height:44px;display:inline-flex;align-items:center}h1{font-size:clamp(2.1rem,6vw,4rem);line-height:1.12;max-width:850px}h2{margin-top:42px;line-height:1.25}p{max-width:800px}section{margin:36px 0}.cta{display:inline-flex;background:#155eef;color:white;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:700}.links,.legacy-related{display:flex;flex-wrap:wrap;gap:12px}.legacy-related{max-width:1080px;margin:24px auto;padding:24px;border-top:1px solid #eee}.crumb{font-size:.9rem;color:#555}footer{border-top:1px solid #eee;margin-top:48px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}.card{border:1px solid #ddd;border-radius:12px;padding:18px}@media(max-width:600px){body{font-size:16px}header{align-items:flex-start;flex-direction:column}main,header,footer{padding:18px}}`;
const fallbackCss = `#root>.seo-fallback{font:17px/1.7 Inter,Arial,sans-serif;color:#171717;background:#fff}#root>.seo-fallback *{box-sizing:border-box}#root>.seo-fallback header,#root>.seo-fallback main,#root>.seo-fallback footer{max-width:1080px;margin:auto;padding:24px}#root>.seo-fallback header{display:flex;align-items:center;justify-content:space-between;gap:20px;border-bottom:1px solid #eee}#root>.seo-fallback header a,#root>.seo-fallback footer a,#root>.seo-fallback main a{color:#155eef}#root>.seo-fallback nav{display:flex;flex-wrap:wrap;gap:16px}#root>.seo-fallback a{min-height:44px;display:inline-flex;align-items:center}#root>.seo-fallback h1{font-size:clamp(2.1rem,6vw,4rem);line-height:1.12;max-width:850px}#root>.seo-fallback h2{margin-top:42px;line-height:1.25}#root>.seo-fallback p{max-width:800px}#root>.seo-fallback section{margin:36px 0}#root>.seo-fallback .cta{display:inline-flex;background:#155eef;color:white;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:700}#root>.seo-fallback .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}#root>.seo-fallback .card{border:1px solid #ddd;border-radius:12px;padding:18px}#root>.seo-fallback footer{border-top:1px solid #eee;margin-top:48px}@media(max-width:600px){#root>.seo-fallback{font-size:16px}#root>.seo-fallback header{align-items:flex-start;flex-direction:column}#root>.seo-fallback main,#root>.seo-fallback header,#root>.seo-fallback footer{padding:18px}}`;
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const allLinks = services.map(s=>`<a href="/${s.slug}/">${esc(s.kw)}</a>`).join('');
const verification = process.env.NEXT_PUBLIC_GSC_VERIFICATION ? `<meta name="google-site-verification" content="${esc(process.env.NEXT_PUBLIC_GSC_VERIFICATION)}">` : '';
const gaId = process.env.NEXT_PUBLIC_GA_ID || "G-7QPP11DXVE";
if (!/^G-[A-Z0-9]+$/.test(gaId)) throw new Error("Invalid GA4 measurement ID");
const analytics = `<link rel="stylesheet" href="/analytics-consent.css"><script defer src="/analytics-consent.js" data-measurement-id="${esc(gaId)}"></script>`;
const shell = ({path,title,description,h1,body,schema,nav=true,hydrate=false,rawDocument=false}) => {
  const headStyle = hydrate ? (!rawDocument && `<style>${fallbackCss}</style>`) : `<style>${css}</style>`;
  const appStyleLink = hydrate && appStyles ? `<link rel="stylesheet" href="/assets/${appStyles}">` : '';
  const bootGuard = hydrate && !rawDocument ? '<style>html.js-starting #root>.seo-fallback{visibility:hidden}</style><script>document.documentElement.classList.add("js-starting")</script>' : '';
  const businessProfileVerification = path === '/' ? '<meta name="business-profile-verification" content="Gubc6m-0xJp6Kelpon7HfGU88dLbxk_jWkjx57Hny9E">' : '';
  const fallback = rawDocument
    ? body
    : `${hydrate ? '<div class="seo-fallback">' : ''}${nav ? `<header><a href="/" aria-label="Techverse AI home"><img src="/logo.png" alt="Techverse AI" class="seo-logo" width="96" height="96"></a><nav><a href="${serviceIndex}">Services</a><a href="/portfolio">Portfolio</a><a href="/about-us">About Us</a><a href="/contact">Contact Us</a></nav></header>` : ''}<main>${body}</main><footer><p>Techverse AI � Delhi NCR and India</p><div class="links"><a href="${serviceIndex}">All development services</a><a href="/about-us">About Techverse AI</a><a href="/contact">Enquire about a project</a><a href="/terms">Terms</a><a href="/privacy">Privacy</a><a href="/refund">Refunds</a></div><p><a href="mailto:contact@techverseai.tech">contact@techverseai.tech</a></p></footer>${hydrate ? '</div>' : ''}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(description)}">${verification}${businessProfileVerification}<link rel="canonical" href="${origin}${path}"><meta property="og:type" content="website"><meta property="og:url" content="${origin}${path}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${origin}/logo.png"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(description)}"><meta name="twitter:image" content="${origin}/logo.png"><link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" href="/favicon-32.png" sizes="32x32"><link rel="apple-touch-icon" href="/apple-touch-icon.png">${headStyle || ''}${appStyleLink}${bootGuard}<script type="application/ld+json">${JSON.stringify(schema)}</script>${analytics}</head><body>${hydrate ? '<div id="root">' : ''}${fallback}${hydrate ? '</div>' : ''}${hydrate && appBundle ? `<script type="module" src="/assets/${appBundle}"></script>` : ''}</body></html>`;
};
const org = {'@context':'https://schema.org','@type':'Organization','@id':`${origin}/#organization`,name:'Techverse AI',url:`${origin}/`,logo:`${origin}/logo.png`,email:'contact@techverseai.tech',address:{'@type':'PostalAddress',addressLocality:'New Delhi',addressCountry:'IN'},sameAs:['https://www.instagram.com/techverseai00/','https://www.linkedin.com/in/techverse-ai-digital-solution-37b998426/','https://x.com/TechVerseAII']};
const pageFiles = [];
const legacyPages = [
  { file:'portfolio', path:'/portfolio', module:'/src/components/PortfolioPage.tsx', component:'PortfolioPage', title:'Portfolio | Techverse AI', description:'Explore Techverse AI website and application projects, with branded showcases and live websites or prototype previews.', links:[['/customized','Custom development'],['/contact','Discuss a project']] },
  { file:'prebuilt', path:'/prebuilt', module:'/src/components/PrebuiltPage.tsx', component:'PrebuiltPage', title:'Prebuilt SaaS Delivery in 48–72 Hours | Techverse AI', description:'Explore branded prebuilt SaaS from Techverse AI. Review the stated 48–72 hour delivery and discuss fit, scope and handover for your business.', service:'Prebuilt SaaS solutions', links:[['/saas-development-company-india/','SaaS development company in India']] },
  { file:'customized', path:'/customized', module:'/src/components/CustomizedPage.tsx', component:'CustomizedPage', title:'Custom Web and App Development | Techverse AI', description:'Explore custom web and app development from Techverse AI through selected projects, then discuss requirements for your own product or business.', service:'Custom software development', links:[['/website-development-company-delhi/','Website development in Delhi'],['/mobile-app-development-company-delhi/','Mobile app development in Delhi'],['/shopify-development-company-delhi/','Shopify development in Delhi']] },
  { file:'contact', path:'/contact', module:'/src/components/ContactPage.tsx', component:'ContactPage', title:'Contact Techverse AI | Project Enquiries', description:'Contact Techverse AI about a website, mobile app, ecommerce, SaaS, AI software or branding project. Find the enquiry form and available contact details.', links:[['/services/','Browse development services'],['/website-development-company-delhi/','Website development'],['/saas-development-company-india/','Prebuilt SaaS']] },
  { file:'book-a-call', path:'/book-a-call', module:'/src/components/BookACallPage.tsx', component:'BookACallPage', title:'Book a Free Discovery Call | Techverse AI', description:'Schedule a free 30-minute discovery call with Techverse AI to discuss your website, mobile app, SaaS, AI development, or business automation requirements.', links:[['/contact','Contact Techverse AI']] },
  { file:'terms', path:'/terms', module:'/src/components/TermsPage.tsx', component:'TermsPage', title:'Terms and Conditions | Techverse AI', description:'Read the terms governing use of the Techverse AI website and services, including prebuilt applications and custom software development projects.', links:[['/services/','Browse services']] },
  { file:'about-us', path:'/about-us', module:'/src/components/AboutPage.tsx', component:'AboutPage', title:'About Techverse AI | Delhi Development Agency', description:'Learn about Techverse AI, a Delhi based web, mobile and AI development agency, its approach to digital products and the technologies used.', links:[['/services/','Browse development services'],['/contact','Discuss a project']] },
  { file:'privacy', path:'/privacy', module:'/src/components/PrivacyPage.tsx', component:'PrivacyPage', title:'Privacy Policy | Techverse AI', description:'Read how Techverse AI describes the information collected through service enquiries and contact forms and how that information is used.', links:[['/contact','Contact Techverse AI']] },
  { file:'refund', path:'/refund', module:'/src/components/RefundPage.tsx', component:'RefundPage', title:'Refund and Cancellation Policy | Techverse AI', description:'Read the Techverse AI refund and cancellation policy for custom development projects and prebuilt SaaS solutions.', links:[['/contact','Contact Techverse AI']] },
];
const ssrVite = await createServer({ server:{middlewareMode:true}, optimizeDeps:{noDiscovery:true,entries:[]}, appType:'custom', logLevel:'error' });
try {
  const { ServicePages } = await ssrVite.ssrLoadModule('/src/components/ServicePages.tsx');
  for (const service of services) {
    const path='/' + service.slug + '/';
    const pageFaqs=[...service.faq,...(extraFaqs[service.slug]||[])];
    const faqSchema={'@type':'FAQPage',mainEntity:pageFaqs.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))};
    const breadcrumbs={'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:origin+'/'},{'@type':'ListItem',position:2,name:'Services',item:origin+serviceIndex},{'@type':'ListItem',position:3,name:service.kw,item:origin+path}]};
    const schema={'@context':'https://schema.org','@graph':[org,{'@type':'Service',name:service.kw,serviceType:service.kw,provider:{'@id':org['@id']},areaServed:['Delhi NCR','India'],description:service.desc},breadcrumbs,faqSchema]};
    const body=renderToStaticMarkup(React.createElement(ServicePages,{slug:service.slug}));
    pageFiles.push([service.slug+'/index.html',shell({path,title:service.title,description:service.desc,body,schema,hydrate:true,rawDocument:true,nav:false})]);
  }
  const directoryBody=renderToStaticMarkup(React.createElement(ServicePages,{slug:'services'}));
  pageFiles.push(['services/index.html',shell({path:serviceIndex,title:'Web, App & AI Development Services | Techverse AI',description:'Explore web, mobile, ecommerce, SaaS and AI development services from Techverse AI for businesses in Delhi NCR and across India.',body:directoryBody,schema:{'@context':'https://schema.org','@graph':[org,{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:origin+'/'},{'@type':'ListItem',position:2,name:'Services',item:origin+serviceIndex}]}]},hydrate:true,rawDocument:true,nav:false})]);
  const { HomePage } = await ssrVite.ssrLoadModule('/src/App.tsx');
  const homepageBody = renderToStaticMarkup(React.createElement(HomePage));
  pageFiles.unshift(['index.html', shell({path:'/',title:'Web Development & AI Automation Agency in Delhi | Techverse AI',description:'Techverse AI builds custom websites, mobile apps, ecommerce, SaaS and AI automation for startups and businesses in Delhi NCR and across India.',body:homepageBody,hydrate:true,rawDocument:true,nav:false,schema:{'@context':'https://schema.org','@graph':[org,{'@type':'WebSite','name':'Techverse AI','url':origin+'/'}]}})]);
  for (const page of legacyPages) {
    const component = (await ssrVite.ssrLoadModule(page.module))[page.component];
    let markup = renderToStaticMarkup(React.createElement(component));
    const breadcrumb = {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:`${origin}/`},{'@type':'ListItem',position:2,name:page.component.replace('Page','').replace('Us',' Us'),item:`${origin}${page.path}`}]};
    const graph = [org,breadcrumb];
    if (page.service) graph.push({'@type':'Service',name:page.service,provider:{'@id':org['@id']},description:page.description,areaServed:['Delhi NCR','India']});
    const schema = {'@context':'https://schema.org','@graph':graph};
    pageFiles.push([`${page.file}/index.html`,shell({path:page.path,title:page.title,description:page.description,body:markup,schema,nav:false,hydrate:true,rawDocument:true})]);
  }
} finally {
  await ssrVite.close();
}

await mkdir('dist',{recursive:true});
for (const [file,html] of pageFiles) { const target=join('dist',file); await mkdir(target.slice(0,target.lastIndexOf('/')),{recursive:true}); await writeFile(target,html); }
const staticRoutes=['/','/prebuilt','/customized','/portfolio','/contact','/book-a-call','/about-us','/terms','/privacy','/refund',serviceIndex,...services.map(s=>'/'+s.slug+'/')];
const sitemap=`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${staticRoutes.map(route=>`<url><loc>${origin}${route}</loc></url>`).join('')}</urlset>`;
await writeFile('dist/sitemap.xml',sitemap);
await writeFile('dist/robots.txt',`User-agent: *\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: Claude-SearchBot\nAllow: /\n\nUser-agent: GPTBot\nAllow: /\n\nUser-agent: ChatGPT-User\nAllow: /\n\nUser-agent: Google-Extended\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nUser-agent: ClaudeBot\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
const generatedHtml = pageFiles.map(([, html]) => html).join('\n');
const forbiddenCanonicalUrls = generatedHtml.match(/https?:\/\/(?:www\.)?techverseai\.tech(?:[/:#?"']|$)/gi) || [];
if (forbiddenCanonicalUrls.length) {
  throw new Error(`Generated page contains ${forbiddenCanonicalUrls.length} non-canonical Techverse URL(s).`);
}
console.log(`Prerendered ${pageFiles.length} crawlable pages; sitemap contains ${staticRoutes.length} URLs.`);
