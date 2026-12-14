import {useState,useEffect} from 'react';import {Link} from 'react-router-dom';
import {useApp} from '../context/AppContext.jsx';import {MOODS,CHALLENGES} from '../data.js';import BarChart from '../components/BarChart.jsx';
export default function Dashboard(){
  const {moods,entries,done,sessions,wellnessDays=[]}=useApp();const [q,setQ]=useState(null);
  useEffect(()=>{fetch('/quotes.json').then(r=>r.json()).then(d=>setQ(d[new Date().getDate()%d.length])).catch(()=>setQ({text:'Take a deep breath.',author:'MindBloom'}))},[]);
  const avg=moods.length?(moods.reduce((a,m)=>a+m.value,0)/moods.length).toFixed(1):'–';
  const chart=moods.slice(-7).map(m=>({...MOODS[m.value-1],...m}));
  const sortedDays=[...wellnessDays].sort();let streak=0;const todayKey=new Date().toISOString().slice(0,10);const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);const startOffset=sortedDays.includes(todayKey)?0:1;for(let i=startOffset;i<sortedDays.length+startOffset;i++){const expected=new Date();expected.setDate(expected.getDate()-i);const key=expected.toISOString().slice(0,10);if(sortedDays.includes(key))streak++;else break;}
  const weekCount=wellnessDays.filter(d=>{const diff=(new Date(`${new Date().toISOString().slice(0,10)}T12:00:00`)-new Date(`${d}T12:00:00`))/86400000;return diff>=0&&diff<7}).length;
  const h=new Date().getHours();const greet=h<12?'Good morning':h<18?'Good afternoon':'Good evening';
  return <div><h2>{greet} 🌿</h2>
    {q&&<div className="card quote hero">“{q.text}”<small>— {q.author}</small></div>}
    <div className="grid stats">
      <div className="card stat"><b>{moods.length}</b>Mood logs</div><div className="card stat"><b>{avg}</b>Avg mood</div>
      <div className="card stat"><b>{entries.length}</b>Journal entries</div><div className="card stat"><b>{sessions}</b>Sessions done</div>
      <div className="card stat"><b>{done.length}/{CHALLENGES.length}</b>Challenges</div><div className="card stat"><b>🔥 {streak}</b>Day streak</div></div>
    <div className="card streak-card"><div><p className="eyebrow">GENTLE CONSISTENCY</p><h3>You're showing up for yourself 🌱</h3><p className="muted">{weekCount} of the last 7 days included a mood check-in, journal entry or meditation.</p></div><div className="streak-progress"><b>{weekCount}/7</b><div className="progress"><div style={{width:`${weekCount/7*100}%`}}/></div><small className="muted">A streak is a friendly reminder, not a requirement.</small></div></div>
    <div className="card"><p className="eyebrow">SMALL MILESTONES</p><h3>Your wellness badges</h3><div className="badge-row">{[{name:'First check-in',icon:'🌱',earned:moods.length>0},{name:'Little writer',icon:'📖',earned:entries.length>0},{name:'Finding calm',icon:'🧘',earned:sessions>=5},{name:'Showing up',icon:'✨',earned:wellnessDays.length>=7}].map(b=><div className={`achievement ${b.earned?'earned':''}`} key={b.name}><span>{b.icon}</span><b>{b.name}</b><small>{b.earned?'Unlocked':'Keep exploring'}</small></div>)}</div></div>
    <div className="grid two"><div className="card"><h3>Last 7 moods</h3><BarChart data={chart}/></div>
      <div className="card"><h3>Quick actions</h3><div className="col"><Link className="btn" to="/mood">Log mood</Link><Link className="btn" to="/journal">Write journal</Link>
        <Link className="btn" to="/meditate">Breathe / Meditate</Link><Link className="btn" to="/explore">Relief activities</Link><Link className="btn ghost" to="/move">Movement ideas</Link></div></div></div></div>;
}
