import {useState,useEffect,useRef} from 'react';import Tabs from '../components/Tabs.jsx';import {useApp} from '../context/AppContext.jsx';import useCountdown,{fmt} from '../hooks/useCountdown.js';
function Timer({label,seconds,onDone}){const t=useCountdown(seconds,onDone);const pct=100-(t.left/seconds)*100;return <div className="timer"><div className="ring" style={{background:`conic-gradient(var(--accent) ${pct}%,var(--soft) 0)`}}><div className="inner">{fmt(t.left)}</div></div><p className="muted">{label}</p><div className="row center"><button className="btn" onClick={t.running?t.pause:t.start}>{t.running?'Pause':'Start'}</button><button className="btn ghost" onClick={t.reset}>Reset</button></div></div>}
function Soundscape(){
 const [sound,setSound]=useState('Rain on leaves');
 const [playing,setPlaying]=useState(false);
 const [volume,setVolume]=useState(72);
 const audioRef=useRef(null);
 const choices=[
  {name:'Rain on leaves',icon:'🌧️',detail:'A full, steady rainfall with soft leafy ambience.'},
  {name:'Ocean at dusk',icon:'🌊',detail:'Slow rolling waves and a deep, gentle wash.'},
  {name:'Night forest',icon:'🌌',detail:'A low forest breeze with distant night tones.'},
  {name:'Singing bowl',icon:'🔔',detail:'Warm, resonant tones with lingering harmonics.'},
  {name:'Cosy fireplace',icon:'🔥',detail:'Soft crackling texture and a warm low hush.'},
  {name:'Floating chimes',icon:'✨',detail:'Gentle, airy tones drifting in and out.'}
 ];
 const selected=choices.find(x=>x.name===sound)||choices[0];
 function stop(){const a=audioRef.current;if(a){try{a.sources.forEach(n=>{try{n.stop()}catch{}});a.ctx.close()}catch{}audioRef.current=null}setPlaying(false)}
 function makeNoise(ctx,filterType,frequency,q=0.7){const length=ctx.sampleRate*4;const buffer=ctx.createBuffer(1,length,ctx.sampleRate);const data=buffer.getChannelData(0);for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*0.8;const src=ctx.createBufferSource();src.buffer=buffer;src.loop=true;const filter=ctx.createBiquadFilter();filter.type=filterType;filter.frequency.value=frequency;filter.Q.value=q;const gain=ctx.createGain();src.connect(filter);filter.connect(gain);src.start();return {src,filter,gain}}
 async function start(){
  if(playing){stop();return}
  const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;
  const ctx=new Ctx();await ctx.resume();const master=ctx.createGain();master.gain.value=(volume/100)*0.78;master.connect(ctx.destination);const sources=[];const nodes=[];
  const addNoise=(type,freq,gainValue)=>{const n=makeNoise(ctx,type,freq);n.gain.gain.value=gainValue;n.gain.connect(master);sources.push(n.src);nodes.push(n.filter,n.gain);return n};
  const addTone=(hz,gainValue,type='sine',detune=0)=>{const o=ctx.createOscillator();const g=ctx.createGain();o.type=type;o.frequency.value=hz;o.detune.value=detune;g.gain.value=gainValue;o.connect(g);g.connect(master);o.start();sources.push(o);nodes.push(g);return {o,g}};
  if(sound==='Rain on leaves'){
   addNoise('lowpass',1550,.78);addNoise('highpass',2600,.16);
   const drops=addNoise('bandpass',3900,.09);drops.filter.Q.value=1.1;
  }else if(sound==='Ocean at dusk'){
   const wave=addNoise('lowpass',620,.88);const lfo=ctx.createOscillator(),depth=ctx.createGain();lfo.frequency.value=.075;depth.gain.value=.28;lfo.connect(depth);depth.connect(wave.gain.gain);lfo.start();sources.push(lfo);nodes.push(depth);
   addNoise('bandpass',1150,.12);
  }else if(sound==='Night forest'){
   const wind=addNoise('lowpass',520,.58);const lfo=ctx.createOscillator(),depth=ctx.createGain();lfo.frequency.value=.045;depth.gain.value=.18;lfo.connect(depth);depth.connect(wind.gain.gain);lfo.start();sources.push(lfo);nodes.push(depth);
   [880,1174.66,1567.98].forEach((hz,i)=>{const t=addTone(hz,.012,'sine');const trem=ctx.createOscillator(),tg=ctx.createGain();trem.frequency.value=.12+i*.035;tg.gain.value=.008;trem.connect(tg);tg.connect(t.g.gain);trem.start();sources.push(trem);nodes.push(tg)});
  }else if(sound==='Singing bowl'){
   [220,329.63,440,659.25].forEach((hz,i)=>{const t=addTone(hz,.065/(i+1),'sine');t.g.gain.setValueAtTime(.001,ctx.currentTime);t.g.gain.linearRampToValueAtTime(.065/(i+1),ctx.currentTime+2);});
   const hush=addNoise('lowpass',420,.08);
  }else if(sound==='Cosy fireplace'){
   addNoise('lowpass',520,.42);const crackle=addNoise('highpass',2100,.24);const lfo=ctx.createOscillator(),depth=ctx.createGain();lfo.frequency.value=2.2;depth.gain.value=.12;lfo.connect(depth);depth.connect(crackle.gain.gain);lfo.start();sources.push(lfo);nodes.push(depth);
  }else{
   addNoise('lowpass',750,.16);
   [261.63,392,523.25,659.25].forEach((hz,i)=>{const t=addTone(hz,.035/(i+1),'sine');const lfo=ctx.createOscillator(),depth=ctx.createGain();lfo.frequency.value=.07+i*.025;depth.gain.value=.012;lfo.connect(depth);depth.connect(t.g.gain);lfo.start();sources.push(lfo);nodes.push(depth)});
  }
  audioRef.current={ctx,master,sources,nodes};setPlaying(true);
 }
 useEffect(()=>{if(audioRef.current)audioRef.current.master.gain.setTargetAtTime((volume/100)*.78,audioRef.current.ctx.currentTime,.08)},[volume]);
 useEffect(()=>()=>{const a=audioRef.current;if(a){try{a.sources.forEach(n=>{try{n.stop()}catch{}});a.ctx.close()}catch{}}},[]);
 return <div className="soundscape soundscape-enhanced">
  <div className="soundscape-heading"><div className="sound-icon">{selected.icon}</div><div className="sound-info"><b>Sound garden</b><span>{selected.detail}</span></div><span className={`sound-status ${playing?'is-playing':''}`}>{playing?'● PLAYING':'READY'}</span></div>
  <div className="soundscape-controls"><label className="sound-select-label">Choose your atmosphere<select value={sound} onChange={e=>{if(playing)stop();setSound(e.target.value)}}>{choices.map(x=><option key={x.name}>{x.name}</option>)}</select></label><button className="btn sound-play-btn" onClick={start}>{playing?'Ⅱ Stop sound':'▶ Play sound'}</button></div>
  <div className="sound-volume"><label htmlFor="sound-volume">🔊 Volume <b>{volume}%</b></label><input id="sound-volume" type="range" min="0" max="100" value={volume} onChange={e=>setVolume(+e.target.value)}/><span className="muted">Adjust to a comfortable listening level. Start at a low volume if using headphones.</span></div>
 </div>
}
function Meditation(){const {setSessions,toast,markWellnessDay,setSessionDates}=useApp();const [min,setMin]=useState(5);return <div className="meditation-stage"><div className="meditation-copy"><p className="eyebrow">A MOMENT JUST FOR YOU</p><h3>Find your quiet place</h3><p>Settle in, soften your shoulders, and let your attention return to your breath.</p></div><div className="meditation-art"><div className="sun-glow"/><div className="meditation-orb">✦</div><span className="art-leaf leaf-one">✿</span><span className="art-leaf leaf-two">✧</span></div><label className="duration-label">Session length <select value={min} onChange={e=>setMin(+e.target.value)}>{[1,3,5,10,15,20].map(m=><option key={m} value={m}>{m} min</option>)}</select></label><Timer key={min} label="Breathe naturally. There is nowhere else you need to be." seconds={min*60} onDone={()=>{setSessions(s=>s+1);setSessionDates(d=>d.includes(new Date().toISOString().slice(0,10))?d:[...d,new Date().toISOString().slice(0,10)]);markWellnessDay();toast('Meditation complete — well done 🌿')}}/><Soundscape/></div>}
const PH=[['Inhale',4],['Hold',4],['Exhale',6]];
function Breathing(){const [on,setOn]=useState(false);const [i,setI]=useState(0);useEffect(()=>{if(!on)return;const id=setTimeout(()=>setI(x=>(x+1)%3),PH[i][1]*1000);return()=>clearTimeout(id)},[on,i]);return <div className="card center breathing-stage"><p className="eyebrow">FOLLOW THE CIRCLE</p><h3>Let your breath find a rhythm</h3><div className={'orb '+(!on?'':i===0?'grow':i===2?'shrink':'held')} style={{transitionDuration:PH[i][1]+'s'}}>{on?PH[i][0]:'Ready'}</div><p className="muted">Inhale 4s · Hold 4s · Exhale 6s</p><button className="btn" onClick={()=>{setOn(!on);setI(0)}}>{on?'Stop exercise':'Start breathing'}</button><Soundscape/></div>}
function Pomodoro(){const {setSessions,toast}=useApp();const [mode,setMode]=useState('Focus');const mins={Focus:25,'Short break':5,'Long break':15};return <div className="card center"><Tabs tabs={Object.keys(mins)} active={mode} onChange={setMode}/><Timer key={mode} label={mode==='Focus'?'Stay focused on one task':'Relax and recharge'} seconds={mins[mode]*60} onDone={()=>{if(mode==='Focus')setSessions(s=>s+1);toast(mode+' finished 🍅')}}/></div>}
export default function Meditate(){const [tab,setTab]=useState('Meditation');return <div className="calm-page"><div className="page-heading"><div><p className="eyebrow">SLOW DOWN · RESET · RECHARGE</p><h2>Calm Space</h2><p className="muted">A peaceful corner for mindful pauses and focused breaks.</p></div></div><Tabs tabs={['Meditation','Breathing','Pomodoro']} active={tab} onChange={setTab}/>{tab==='Meditation'&&<Meditation/>}{tab==='Breathing'&&<Breathing/>}{tab==='Pomodoro'&&<Pomodoro/>}</div>}
