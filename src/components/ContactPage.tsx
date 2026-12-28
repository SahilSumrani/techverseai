import React, {useState} from 'react';
import {Navbar} from './Navbar';
import {Footer} from './Footer';
import {CheckCircle2, Instagram, Linkedin} from 'lucide-react';
import {saveQuery} from '../services/queryService';
import './contact-redesign.css';
const emptyForm={name:'',phone:'',email:'',subject:'',message:''};
const services=['Website','Mobile app','AI & automation','SaaS / MVP','UI/UX & branding','SEO / AEO','Other'];
export const ContactPage:React.FC=()=>{
 const [formData,setFormData]=useState(emptyForm),[pending,setPending]=useState(false),[submitted,setSubmitted]=useState(false),[errorMessage,setErrorMessage]=useState('');
 const handleSubmit=async(e:React.FormEvent)=>{
  e.preventDefault();if(pending)return;
  if(Object.values(formData).some(v=>!v.trim())||formData.phone.trim().length<7){setErrorMessage('Please complete all fields with a valid contact number.');return;}
  setPending(true);setErrorMessage('');
  try{await saveQuery({...formData,source:'Contact Us Page'});(window as Window & {dataLayer?:unknown[]}).dataLayer?.push({event:'enquiry_form_submit',page_location:window.location.pathname});setSubmitted(true)}
  catch(error){console.error('Could not submit the contact inquiry:',error);setErrorMessage('Your inquiry could not be submitted. Please try again or contact us by email.')}
  finally{setPending(false)}
 };
 return <div className="contact-redesign min-h-screen text-gray-900"><header><Navbar motionPreview /></header>
 <main id="main-content" className="contact-layout"><section className="contact-intro">
  <h1>Let's <span>talk.</span></h1>
  <p className="contact-lead">Tell us about your idea, your goals and when you want to launch. We'll help you work out the next step.</p>
  <div className="contact-details"><div><span>Email us</span><a href="mailto:contact@techverseai.tech">contact@techverseai.tech</a></div><div><span>Based in</span><p>Delhi, India</p></div></div>
  <div className="contact-social"><span>Find us online</span><div className="contact-social-links">
    <a href="https://www.instagram.com/techverseai00/" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Instagram size={20} aria-hidden="true"/></a>
    <a href="https://www.linkedin.com/in/techverse-ai-digital-solution-37b998426/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Linkedin size={20} aria-hidden="true"/></a>
    <a href="https://x.com/TechVerseAII" target="_blank" rel="noopener noreferrer" aria-label="X"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23.2 22H17l-4.9-7.1L5.9 22H2.8l7.4-8.5L2.4 2h6.4l4.4 6.4L18.9 2Zm-1.1 18h1.7L7.9 4H6.1l11.7 16Z"/></svg></a>
  </div></div>
 </section><section className="contact-form-panel" aria-labelledby="enquiry-heading">
 {submitted?<div className="contact-success" role="status"><CheckCircle2 size={42}/><h2>Message received.</h2><p>Thank you for reaching out. Our team will review your enquiry.</p><button type="button" className="motion-secondary" onClick={()=>{setFormData(emptyForm);setSubmitted(false)}}>Send another enquiry</button></div>:
 <form onSubmit={handleSubmit} aria-busy={pending}><h2 id="enquiry-heading">Send us a message</h2><p className="contact-form-note">All fields are required.</p>
 <div className="contact-input-grid">
 <label>Your name<input name="name" required autoComplete="name" maxLength={120} placeholder="Full name" value={formData.name} onChange={e=>setFormData({...formData,name:e.target.value})}/></label>
 <label>Your phone / WhatsApp<input name="phone" type="tel" required autoComplete="tel" minLength={7} maxLength={32} placeholder="Your contact number" value={formData.phone} onChange={e=>setFormData({...formData,phone:e.target.value})}/></label>
 <label>Email address<input name="email" type="email" required autoComplete="email" maxLength={320} placeholder="you@company.com" value={formData.email} onChange={e=>setFormData({...formData,email:e.target.value})}/></label>
 </div><fieldset className="contact-service-choice"><legend>What do you need?</legend><div>{services.map(service=><label key={service}><input type="radio" name="subject" value={service} required checked={formData.subject===service} onChange={e=>setFormData({...formData,subject:e.target.value})}/><span>{service}</span></label>)}</div></fieldset>
 <label className="contact-message-label">Tell us about your idea<textarea name="message" required rows={5} maxLength={8000} placeholder="What are you building, and when do you want to launch?" value={formData.message} onChange={e=>setFormData({...formData,message:e.target.value})}/></label>
 {errorMessage&&<p className="contact-error" role="alert">{errorMessage}</p>}
 <div className="contact-submit-row"><button type="submit" className="motion-primary motion-press" disabled={pending}>{pending?'Sending...':'Send message'}</button><p>By submitting, you acknowledge our <a href="/privacy">Privacy Policy.</a></p></div></form>}
 </section></main><Footer/></div>
};
