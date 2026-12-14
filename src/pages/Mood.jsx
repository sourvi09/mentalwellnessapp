import {useMemo,useState} from 'react';
import {useApp} from '../context/AppContext.jsx';
import {MOODS,today} from '../data.js';
import BarChart from '../components/BarChart.jsx';

const reasons=['Studies / exams','Family','Friends','Sleep','Health','Personal thoughts','Something positive','Not sure'];
const advice={
  1:{title:'A gentle next step',items:['Reach out to someone you trust','Try a short grounding or breathing exercise','Write down what is on your mind without judging it'],activity:'5-minute breathing exercise'},
  2:{title:'A little care can help',items:['Take a comfortable short walk','Listen to calming sounds','Write a few lines in your journal'],activity:'Calming music and journaling'},
  3:{title:'Keep your balance',items:['Try a short mindfulness break','Choose one small, manageable goal','Step away from screens for a few minutes'],activity:'3-minute mindfulness break'},
  4:{title:'Notice what is going well',items:['Record what contributed to today','Write one thing you appreciate','Share a positive moment with someone'],activity:'Gratitude journal'},
  5:{title:'Save this moment',items:['Celebrate something you worked on','Save a happy memory in your journal','Share your good news with someone'],activity:'Save a happy memory'}
};
const fmt=(d)=>new Date(`${d}T12:00:00`).toLocaleDateString(undefined,{day:'numeric'});
export default function Mood(){
 const {moods,setMoods,toast,markWellnessDay,entries}=useApp();
 const [f,setF]=useState({value:0,note:'',date:today(),reason:''}); const [err,setErr]=useState(''); const [flt,setFlt]=useState('all'); const [sort,setSort]=useState('new');
 const [month,setMonth]=useState(()=>new Date(`${today()}T12:00:00`)); const [selectedDate,setSelectedDate]=useState(today()); const [after,setAfter]=useState({}); const [afterActivity,setAfterActivity]=useState({});
 const submit=e=>{e.preventDefault();if(!f.value)return setErr('Please select a mood.');if(!f.date)return setErr('Please pick a date.');if(f.note.length>300)return setErr('Note max 300 characters.');
  const entry={id:Date.now(),value:f.value,note:f.note.trim(),date:f.date,reason:f.reason,activity:advice[f.value].activity};setMoods(prev=>[...prev,entry]);markWellnessDay(f.date);setSelectedDate(f.date);setF({value:0,note:'',date:today(),reason:''});setErr('');toast('Mood saved — your suggestions are ready 🌿');};
 const updateAfter=(id,value)=>{setMoods(prev=>prev.map(m=>m.id===id?{...m,afterValue:value,afterActivity:afterActivity[id]||m.activity,afterDate:today()}:m));setAfter(p=>({...p,[id]:false}));toast('Follow-up mood saved');};
 const del=id=>{setMoods(prev=>prev.filter(m=>m.id!==id));toast('Mood deleted');};
 const list=moods.filter(m=>flt==='all'||m.value===+flt).sort((a,b)=>sort==='new'?b.date.localeCompare(a.date)||b.id-a.id:sort==='old'?a.date.localeCompare(b.date):b.value-a.value);
 const start=new Date(month.getFullYear(),month.getMonth(),1); const offset=start.getDay(); const days=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
 const monthKey=`${month.getFullYear()}-${String(month.getMonth()+1).padStart(2,'0')}`;
 const dayMood=(date)=>moods.filter(m=>m.date===date).sort((a,b)=>b.id-a.id)[0];
 const selectedMood=moods.filter(m=>m.date===selectedDate).sort((a,b)=>b.id-a.id); const selectedEntries=entries.filter(e=>e.date===selectedDate);
 const weekDates=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return d.toISOString().slice(0,10)});
 const week=moods.filter(m=>weekDates.includes(m.date)); const avg=week.length?(week.reduce((s,m)=>s+m.value,0)/week.length).toFixed(1):'—';
 const most=MOODS.map(m=>({...m,count:week.filter(x=>x.value===m.value).length})).sort((a,b)=>b.count-a.count)[0];
 const reasonCounts=reasons.map(reason=>({reason,count:week.filter(m=>m.reason===reason).length})).filter(x=>x.count).sort((a,b)=>b.count-a.count);
 const helpful=week.filter(m=>m.afterValue&&m.afterValue>m.value);
 const chart=weekDates.map(date=>{const m=dayMood(date);return {...(m?MOODS[m.value-1]:{label:'No log',emoji:'·',color:'#dce8e4'}),date,value:m?.value||0}});
 const rec=f.value?advice[f.value]:null;
 return <div className="mood-page"><div className="page-heading"><div><p className="eyebrow">CHECK IN WITH YOURSELF</p><h2>Mood Tracker</h2><p className="muted">Your feelings are information, not a score. Take a moment to notice them.</p></div></div>
 <div className="grid two mood-top">
  <form className="card col mood-form" onSubmit={submit}><h3>How are you feeling today?</h3><div className="emojis mood-choices">{MOODS.map(m=><button type="button" key={m.value} className={'emoji'+(f.value===m.value?' on':'')} onClick={()=>setF({...f,value:m.value})} aria-pressed={f.value===m.value}><span>{m.emoji}</span><small>{m.label}</small></button>)}</div>
   <label className="field-label">What might be affecting your mood?</label><select value={f.reason} onChange={e=>setF({...f,reason:e.target.value})}><option value="">Choose a reason (optional)</option>{reasons.map(r=><option key={r}>{r}</option>)}</select>
   <label className="field-label">Add a note (optional)</label><textarea placeholder="Anything you'd like to remember about today?" value={f.note} onChange={e=>setF({...f,note:e.target.value})}/>
   <label className="field-label">Entry date</label><input type="date" max={today()} value={f.date} onChange={e=>setF({...f,date:e.target.value})}/>
   {err&&<p className="err">{err}</p>}<button className="btn" type="submit">Save mood & see suggestions</button>
  </form>
  <section className="card recommendation-card"><p className="eyebrow">YOUR PERSONALIZED CHECK-IN</p>{rec?<><div className="recommend-mood">{MOODS[f.value-1].emoji}</div><h3>{rec.title}</h3><p className="muted">A few gentle ideas for how you feel right now:</p><ul className="recommend-list">{rec.items.map(x=><li key={x}>{x}</li>)}</ul><div className="suggested-activity"><span>Suggested activity</span><b>{rec.activity}</b><small>Try it if it feels right for you. You can choose something else.</small></div></>:<div className="recommend-empty"><div>🌱</div><h3>Your suggestions will appear here</h3><p className="muted">Choose a mood to see small, supportive ideas matched to your check-in.</p></div>}</section>
 </div>
 <div className="grid two">
  <section className="card"><div className="row"><div><p className="eyebrow">LOOK BACK</p><h3>Mood calendar</h3></div><div className="row"><button className="btn ghost small-btn" onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()-1,1))}>‹</button><b>{month.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</b><button className="btn ghost small-btn" onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()+1,1))} disabled={monthKey>=today().slice(0,7)}>›</button></div></div>
   <div className="calendar-grid calendar-weekdays">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=><span key={d}>{d}</span>)}</div><div className="calendar-grid">{Array.from({length:offset},(_,i)=><span key={'blank'+i}/>)}{Array.from({length:days},(_,i)=>{const date=`${monthKey}-${String(i+1).padStart(2,'0')}`;const m=dayMood(date);return <button key={date} className={`calendar-day ${m?'has-mood':''} ${selectedDate===date?'selected':''}`} onClick={()=>setSelectedDate(date)} title={m?`${MOODS[m.value-1].label}: ${m.note||'No note'}`:date}><span>{i+1}</span>{m&&<b>{MOODS[m.value-1].emoji}</b>}</button>})}</div>
   <div className="calendar-legend">{MOODS.map(m=><span key={m.value}>{m.emoji} {m.label}</span>)}</div>
   <div className="selected-day"><b>{new Date(`${selectedDate}T12:00:00`).toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'})}</b>{selectedMood.length?selectedMood.map(m=><p key={m.id}>{MOODS[m.value-1].emoji} {MOODS[m.value-1].label} {m.reason&&`· ${m.reason}`} {m.note&&<small className="muted">— {m.note}</small>}</p>):<p className="muted">No mood entry for this date yet.</p>}{selectedEntries.length>0&&<div className="calendar-journals"><b>Journal entries</b>{selectedEntries.map(e=><p key={e.id}>📖 <strong>{e.title}</strong> <small className="muted">— {e.body.slice(0,100)}{e.body.length>100?'…':''}</small></p>)}</div>}</div>
  </section>
  <section className="card"><p className="eyebrow">YOUR LAST 7 DAYS</p><h3>Weekly mood insights</h3><div className="insight-stats"><div><b>{avg}<small>/5</small></b><span>Average mood</span></div><div><b>{week.length}</b><span>Check-ins</span></div><div><b>{week.length?most.emoji:'—'}</b><span>Most common</span></div></div>
   <div className="weekly-bars">{chart.map((m,i)=><div className="weekly-bar" key={m.date}><div className="weekly-track"><div style={{height:`${m.value*20}%`}} title={m.value?MOODS[m.value-1].label:'No entry'}>{m.value?m.emoji:''}</div></div><small>{['S','M','T','W','T','F','S'][new Date(`${m.date}T12:00:00`).getDay()]}</small></div>)}</div>
   <div className="insight-note"><b>Common influences</b>{reasonCounts.length?reasonCounts.slice(0,3).map(r=><span key={r.reason}>{r.reason} <strong>{r.count}</strong></span>):<p className="muted">Add optional reasons to your check-ins to discover patterns.</p>}</div>
   <div className="insight-note"><b>Activities you reported as helpful</b><p>{helpful.length?`${helpful.length} follow-up check-in${helpful.length===1?'':'s'} showed a higher mood rating afterward.`:'Complete an optional before-and-after check-in to learn which activities seem helpful to you.'}</p></div>
  </section>
 </div>
 <section className="card"><div className="row"><div><p className="eyebrow">YOUR CHECK-IN HISTORY</p><h3>Recent entries</h3></div><div className="row"><select value={flt} onChange={e=>setFlt(e.target.value)}><option value="all">All moods</option>{MOODS.map(m=><option key={m.value} value={m.value}>{m.emoji} {m.label}</option>)}</select><select value={sort} onChange={e=>setSort(e.target.value)}><option value="new">Newest</option><option value="old">Oldest</option><option value="high">Highest mood</option></select></div></div>
  {!list.length&&<p className="muted">Your saved mood entries will appear here.</p>}{list.map(m=><article className="history-entry" key={m.id}><div className="history-main"><span className="history-emoji">{MOODS[m.value-1].emoji}</span><div><b>{MOODS[m.value-1].label} · {m.date}</b><p className="muted">{[m.reason,m.note].filter(Boolean).join(' · ')||'No additional note'}</p>{m.afterValue&&<small className="after-result">After {m.afterActivity||'activity'}: {MOODS[m.afterValue-1].emoji} {MOODS[m.afterValue-1].label} · {m.afterValue>m.value?`up ${m.afterValue-m.value} point(s)`:m.afterValue===m.value?'no rating change':`down ${m.value-m.afterValue} point(s)`}</small>}</div></div><div className="row"><button className="btn ghost small-btn" onClick={()=>setAfter(p=>({...p,[m.id]:!p[m.id]}))}>{m.afterValue?'Update follow-up':'How do you feel now?'}</button><button className="btn danger small-btn" onClick={()=>del(m.id)}>Delete</button></div>{after[m.id]&&<div className="after-panel"><b>Which activity did you try?</b><select value={afterActivity[m.id]||m.activity||''} onChange={e=>setAfterActivity(p=>({...p,[m.id]:e.target.value}))}>{[...(advice[m.value].items),advice[m.value].activity].map(x=><option key={x}>{x}</option>)}</select><b>After trying it, how do you feel?</b><div className="emojis">{MOODS.map(x=><button type="button" className="emoji" key={x.value} onClick={()=>updateAfter(m.id,x.value)} title={x.label}>{x.emoji}</button>)}</div><small className="muted">This is only your personal observation; activities do not guarantee a mood change.</small></div>}</article>)}</section>
 <p className="muted safety-note">MindBloom offers general wellbeing ideas, not diagnosis or treatment. If a low mood persists or feels difficult to manage, consider talking with a trusted person or qualified professional.</p>
 </div>;
}
