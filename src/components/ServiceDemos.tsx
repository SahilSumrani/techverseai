import React, {useEffect,useRef,useState} from 'react';
import {AudioLines, Check, ChevronRight, Mic, Play, RotateCcw, Search} from 'lucide-react';
import {VoiceBeam} from 'voice-glow';
import {ThinkingOrb} from 'thinking-orbs';

export function VoiceAssistantDemo(){
  const [stage,setStage]=useState<'idle'|'listening'|'thinking'|'answered'>('idle');
  const [words,setWords]=useState('');
  const [mounted,setMounted]=useState(false);
  const timers=useRef<ReturnType<typeof setTimeout>[]>([]);
  const sample='Can you help me book a product consultation?';
  useEffect(()=>{setMounted(true);return ()=>timers.current.forEach(clearTimeout)},[]);
  const reset=()=>{timers.current.forEach(clearTimeout);timers.current=[];setStage('idle');setWords('')};
  const run=()=>{
    reset();setStage('listening');
    const list=sample.split(' ');
    list.forEach((_,i)=>timers.current.push(setTimeout(()=>setWords(list.slice(0,i+1).join(' ')),180*(i+1))));
    timers.current.push(setTimeout(()=>setStage('thinking'),180*list.length+350));
    timers.current.push(setTimeout(()=>setStage('answered'),180*list.length+1750));
  };
  const content=<div className="service-voice-card">
    <header><span className="service-voice-avatar">T</span><div><b>Techverse Assistant</b><small>Voice interface concept</small></div><span className="service-demo-label">Demo</span></header>
    <div className="service-voice-thread" aria-live="polite"><p className="service-voice-bubble">Hi! How can I help you today?</p>
      {words&&<p className="service-voice-bubble user">{words}</p>}
      {stage==='thinking'&&<p className="service-voice-status">{mounted&&<ThinkingOrb state="searching" size={20}/>} Preparing a response...</p>}
      {stage==='answered'&&<p className="service-voice-bubble">Absolutely. Share your project goals and we'll help you choose the next steps.</p>}
    </div>
    <div className="service-voice-controls"><small>{stage==='idle'?'Play a sample conversation':stage==='listening'?'Simulated listening':stage==='thinking'?'Thinking':'Sample complete'}</small>
      <button type="button" onClick={stage==='listening'||stage==='thinking'?reset:run} className="service-voice-button" aria-label={stage==='listening'||stage==='thinking'?'Stop sample':'Play sample conversation'}>{stage==='listening'?<AudioLines/>:stage==='thinking'?<RotateCcw/>:stage==='answered'?<Play size={20}/>:<Mic size={22}/>}</button>
    </div>
  </div>;
  return <div className="service-demo voice-demo"><div className="service-demo-copy"><span className="service-demo-kicker">Interactive concept</span><h3>Voice conversations, designed for people.</h3><p>See how a voice agent can display listening, a transcript, processing and a reply. This sample runs locally and never accesses your microphone or sends data.</p><p className="service-demo-credit">Interface inspired by <a href="https://transitions.dev/studio.html?id=c85AR0dBjUE" target="_blank" rel="noopener noreferrer">Transitions.dev's Voice Assistant Card</a>, with <a href="https://libraries.dev/voice" target="_blank" rel="noopener noreferrer">Voice Glow</a> and <a href="https://libraries.dev/orbs" target="_blank" rel="noopener noreferrer">Thinking Orbs</a>.</p></div>
    <div className="service-voice-stage">{mounted?<VoiceBeam level={stage==='listening'?0.75:stage==='thinking'?0.18:0.08} colorVariant="ocean" theme="light" strength={0.65}>{content}</VoiceBeam>:content}</div>
  </div>
}
const phoneViews={Overview:{heading:'Your study space',detail:'Find the resources you need, in one place.',items:['Semester notes','Previous year papers','University alerts']},Resources:{heading:'Study resources',detail:'Choose a category to continue.',items:['Economics','Computer Applications','English']},Updates:{heading:'Latest updates',detail:'Keep track of important announcements.',items:['Date sheet released','Study materials added','Result information']}};
export function MobileConcept(){
  const [tab,setTab]=useState<keyof typeof phoneViews>('Overview');const current=phoneViews[tab];
  return <div className="service-demo mobile-demo"><div className="service-demo-copy"><span className="service-demo-kicker">Original product concept</span><h3>An app that keeps students organized.</h3><p>Explore a responsive education-app interface concept, inspired by the University Updates project. Switch between the tabs to see how navigation feels.</p><p className="service-demo-credit">Illustrative interface, not a published native app.</p></div><div className="service-phone"><div className="service-phone-status">9:41 <span>● ● ▪</span></div><div className="service-phone-brand">StudySpace</div><h4>{current.heading}</h4><p>{current.detail}</p>{current.items.map(t=><div key={t} className="service-phone-row">{t}<ChevronRight size={16}/></div>)}<div className="service-phone-tabs">{(Object.keys(phoneViews) as Array<keyof typeof phoneViews>).map(t=><button key={t} onClick={()=>setTab(t)} aria-pressed={tab===t}>{t}</button>)}</div></div></div>
}
export function WorkflowConcept(){
 const [step,setStep]=useState(-1);
 const steps=['Receive enquiry','Classify the request','Prepare CRM entry','Human review'];
 return <div className="service-demo workflow-demo"><div className="service-demo-copy"><span className="service-demo-kicker">Workflow concept</span><h3>From enquiry to an organized workflow.</h3><p>Explore how an incoming lead can be routed through clearly scoped automation, with a person reviewing the result before it is saved.</p><button type="button" className="service-demo-btn" onClick={()=>setStep(s=>s>=3?-1:s+1)}>{step<0?'Run next step':step===3?'Reset workflow':'Run next step'}</button><p className="service-demo-credit">Interactive simulation; no CRM connection.</p></div><div className="service-flow" aria-live="polite">{steps.map((t,i)=><div key={t} className={i<=step?'completed':''}><span>{i<=step?<Check size={17}/>:i+1}</span><b>{t}</b><small>{i<=step?'Complete':'Pending'}</small></div>)}</div></div>
}
export function SearchConcept(){
 const [active,setActive]=useState(false);
 return <div className="service-demo search-demo"><div className="service-demo-copy"><span className="service-demo-kicker">Search content example</span><h3>Make your services easier to understand.</h3><p>Compare a broad headline with a clearer, service-specific page title and description. This is a demonstration, not a live search ranking.</p><button className="service-demo-btn" onClick={()=>setActive(x=>!x)}>{active?'Show original':'Show optimized example'}</button></div><div className="service-serp"><div><Search size={16}/> Search preview</div><small>techverseai.in</small><h4>{active?'Web Development & AI Automation Agency in Delhi | Techverse AI':'Techverse AI | Digital solutions'}</h4><p>{active?'Custom websites, mobile apps, ecommerce, SaaS and AI automation for startups and businesses in Delhi NCR and across India.':'Digital solutions for businesses.'}</p><span>Illustrative search snippet</span></div></div>
}
