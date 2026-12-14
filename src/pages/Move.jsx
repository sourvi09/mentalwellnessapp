import {useEffect,useMemo,useState} from 'react';
import {useApp} from '../context/AppContext.jsx';

const activities=[
 {id:'stretch',title:'Unwind & stretch',category:'Gentle',energy:['Low','Medium','High'],minutes:4,icon:'🌿',tag:'Release tension',description:'A slow reset for your neck, shoulders and back.',steps:['Sit or stand comfortably and take one easy breath.','Roll your shoulders gently backwards five times.','Tilt your head slightly from side to side without pulling.','Reach both arms overhead, then relax them down.','Finish with a slow breath and notice how you feel.']},
 {id:'walk',title:'Mindful mini walk',category:'Outside',energy:['Low','Medium','High'],minutes:8,icon:'🚶',tag:'Clear your head',description:'A small change of scenery with no pace or distance goal.',steps:['Choose a comfortable, familiar route or walk indoors.','Notice three things you can see around you.','Let your arms move naturally as you walk.','Listen for two different sounds.','Slow down and pause whenever you want.']},
 {id:'dance',title:'One-song dance break',category:'Fun',energy:['Medium','High'],minutes:5,icon:'🎶',tag:'Lift your energy',description:'Move however feels fun. There are no right steps.',steps:['Pick a song you enjoy at a comfortable volume.','Start by gently moving your shoulders or feet.','Let your body follow the rhythm in a way that feels good.','Pause for water or a rest whenever needed.','Finish with a slow breath and a relaxed stretch.']},
 {id:'desk',title:'Desk reset',category:'Gentle',energy:['Low','Medium'],minutes:3,icon:'🪑',tag:'For study breaks',description:'A short screen break between classes or study sessions.',steps:['Look away from your screen and rest your eyes.','Unclench your jaw and lower your shoulders.','Open and close your hands slowly.','Stand up if comfortable and gently stretch.','Return to your task when you feel ready.']},
 {id:'balance',title:'Steady balance flow',category:'Mindful',energy:['Medium','High'],minutes:6,icon:'☀️',tag:'Feel grounded',description:'A gentle coordination routine. Keep a wall or chair nearby.',steps:['Stand near a stable chair or wall for support.','Shift your weight gently from one foot to the other.','If steady, lift one heel and lower it slowly.','Repeat on the other side, holding support as needed.','Finish by standing comfortably and breathing naturally.']},
 {id:'breath',title:'Breathe & loosen up',category:'Mindful',energy:['Low','Medium','High'],minutes:4,icon:'🫧',tag:'Pause and reset',description:'Pair relaxed breathing with small, easy movements.',steps:['Sit comfortably and let your hands rest.','Breathe in gently, then breathe out slowly.','Circle your wrists and relax your fingers.','Repeat a few comfortable breaths without forcing them.','Notice one thing that feels a little more settled.']},
];
const energyOptions=[{id:'Low',icon:'🌱',title:'Low-key',sub:'Keep it gentle'},{id:'Medium',icon:'🌤️',title:'In-between',sub:'A little movement'},{id:'High',icon:'⚡',title:'Energised',sub:'Ready for more'}];

export default function Move(){
 const {markWellnessDay,toast}=useApp();
 const [energy,setEnergy]=useState('Medium');
 const [filter,setFilter]=useState('All');
 const [selected,setSelected]=useState(null);
 const [step,setStep]=useState(0);
 const [seconds,setSeconds]=useState(0);
 const [running,setRunning]=useState(false);
 const [completed,setCompleted]=useState([]);
 const [showAll,setShowAll]=useState(false);
 const visible=useMemo(()=>activities.filter(a=>(a.energy.includes(energy))&&(filter==='All'||a.category===filter)),[energy,filter]);
 const current=activities.find(a=>a.id===selected);
 useEffect(()=>{if(!running)return;const id=setInterval(()=>setSeconds(s=>{if(s<=1){setRunning(false);return 0}return s-1}),1000);return()=>clearInterval(id)},[running]);
 useEffect(()=>{if(current&&!seconds&&!running&&step===0)setSeconds(current.minutes*60)},[current]);
 const start=a=>{setSelected(a.id);setStep(0);setSeconds(a.minutes*60);setRunning(false);};
 const finish=()=>{setRunning(false);setCompleted(p=>p.includes(selected)?p:[...p,selected]);markWellnessDay();toast('You showed up for yourself. Lovely work 🌿');setSelected(null);setSeconds(0);setStep(0)};
 const next=()=>{if(step<current.steps.length-1){setStep(s=>s+1);setSeconds(Math.max(30,Math.round(current.minutes*60/current.steps.length)))}else finish()};
 const format=s=>`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
 return <div className="move-page">
  <section className="move-hero">
   <div className="move-hero-copy"><p className="eyebrow">A LITTLE MOVEMENT, A LITTLE RESET</p><h2>Make room to move.</h2><p>Choose a tiny movement break that meets you where you are. No targets to hit, no perfect routine to follow.</p><div className="move-hero-pills"><span>✦ At your pace</span><span>♡ No pressure</span><span>↗ 3–8 minute resets</span></div></div>
   <div className="move-hero-art" aria-hidden="true"><div className="move-sun"/><div className="move-hill hill-back"/><div className="move-hill hill-front"/><span className="move-spark spark-a">✦</span><span className="move-spark spark-b">✧</span><span className="move-person">☀</span></div>
  </section>
  <section className="move-energy card">
   <div className="row"><div><p className="eyebrow">FIRST, CHECK IN</p><h3>What kind of energy do you have today?</h3><p className="muted">There is no wrong answer. You can change this anytime.</p></div><span className="move-step-count">01 / 03</span></div>
   <div className="energy-options">{energyOptions.map(x=><button key={x.id} className={`energy-option ${energy===x.id?'active':''}`} onClick={()=>{setEnergy(x.id);setSelected(null)}}><span className="energy-emoji">{x.icon}</span><b>{x.title}</b><small>{x.sub}</small></button>)}</div>
  </section>
  {current&&<section className="move-session card" aria-live="polite">
   <div className="row"><div><p className="eyebrow">YOUR MINI SESSION</p><h3>{current.icon} {current.title}</h3><p className="muted">Step {step+1} of {current.steps.length}</p></div><button className="btn ghost small-btn" onClick={()=>{setSelected(null);setRunning(false)}}>Close</button></div>
   <div className="move-progress"><span style={{width:`${((step+1)/current.steps.length)*100}%`}}/></div>
   <div className="move-guidance"><span className="move-guidance-number">{String(step+1).padStart(2,'0')}</span><div><small>TAKE YOUR TIME</small><h3>{current.steps[step]}</h3><p className="muted">Keep every movement gentle and within a comfortable range.</p></div></div>
   <div className="move-session-controls"><div className="move-clock">{format(seconds)}</div><div className="row"><button className="btn ghost" onClick={()=>setRunning(v=>!v)}>{running?'Ⅱ Pause':'▶ Start timer'}</button><button className="btn" onClick={next}>{step===current.steps.length-1?'Finish session':'Next step →'}</button></div></div>
  </section>}
  <section className="move-library">
   <div className="row move-library-heading"><div><p className="eyebrow">PICK YOUR RESET</p><h3>What sounds good right now?</h3><p className="muted">Tap any activity to open a guided mini-session.</p></div><span className="move-step-count">02 / 03</span></div>
   <div className="move-filters">{['All','Gentle','Mindful','Fun','Outside'].map(x=><button key={x} className={filter===x?'active':''} onClick={()=>setFilter(x)}>{x}</button>)}</div>
   <div className="move-activity-grid">{(showAll?visible:visible.slice(0,4)).map((a,i)=><button key={a.id} className={`move-activity-card ${selected===a.id?'selected':''}`} onClick={()=>start(a)}><div className="move-card-top"><span className="move-card-icon">{a.icon}</span><span className="move-card-time">◷ {a.minutes} min</span></div><span className="move-card-tag">{a.tag}</span><b>{a.title}</b><p>{a.description}</p><span className="move-card-action">{selected===a.id?'Session open':'Start this reset'} <span>→</span></span>{completed.includes(a.id)&&<span className="move-done">✓ Tried</span>}</button>)}</div>
   {visible.length>4&&<button className="btn ghost move-show-more" onClick={()=>setShowAll(v=>!v)}>{showAll?'Show fewer':'See all activities'}</button>}
   {visible.length===0&&<div className="card center"><p>No activities in this filter for this energy level. Try another category.</p></div>}
  </section>
  <section className="move-finish-card"><div><p className="eyebrow">SMALL STEPS COUNT</p><h3>Your movement moments</h3><p>Trying something is enough. You can come back whenever it feels right.</p></div><div className="move-completion-count"><strong>{completed.length}</strong><span>activities tried<br/>this visit</span></div></section>
  <p className="safety-note muted">Choose movements that feel comfortable for you. You can pause, skip, or stop at any time. Stop if you feel pain, dizziness, or unwell. These are general wellbeing ideas, not a personalised exercise or medical plan.</p>
 </div>
}
