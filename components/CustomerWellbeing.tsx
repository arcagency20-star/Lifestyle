"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Slot = { id:string; starts_at:string; ends_at:string; session_type:string; practitioner_name:string; specialty:string; biography:string };
type Appointment = { id:string; status:string; session_type:string; meeting_url:string|null; starts_at:string; ends_at:string; practitioner_name:string; specialty:string };
type Habit = { habit_key:string; log_date:string; completed:boolean };
type Data = { slots:Slot[]; appointments:Appointment[]; habits:Habit[]; practitioners:{auth_user_id:string;full_name:string;specialty:string;biography:string;years_experience:number|null}[] };

const habits = [
  {key:"movement",label:"Move your body",hint:"A walk, stretch or movement break",icon:"↗"},
  {key:"mindfulness",label:"Mindful pause",hint:"Breathe, reflect or journal",icon:"◌"},
  {key:"nutrition",label:"Nourish yourself",hint:"Make one balanced food choice",icon:"✳"},
  {key:"sleep",label:"Rest routine",hint:"Make space for restorative sleep",icon:"☾"},
  {key:"water",label:"Drink water",hint:"Keep hydration within reach",icon:"♧"}
];
const dateKey=(d:Date)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const pretty=(s:string,opts:Intl.DateTimeFormatOptions={weekday:"short",day:"numeric",month:"short"})=>new Intl.DateTimeFormat("en-KE",opts).format(new Date(s));
const time=(s:string)=>new Intl.DateTimeFormat("en-KE",{hour:"numeric",minute:"2-digit"}).format(new Date(s));

export function CustomerWellbeing() {
  const [data,setData]=useState<Data>({slots:[],appointments:[],habits:[],practitioners:[]});
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState("");
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [month,setMonth]=useState(()=>new Date(new Date().getFullYear(),new Date().getMonth(),1));
  const [selected,setSelected]=useState(dateKey(new Date()));

  const load=useCallback(async()=>{setLoading(true);try{const r=await fetch("/api/customer/wellbeing",{cache:"no-store"});const j=await r.json();if(!r.ok)throw new Error(j.error||"Unable to load your wellbeing space.");setData(j);}catch(e){setError(e instanceof Error?e.message:"Unable to load your wellbeing space.");}finally{setLoading(false);}},[]);
  useEffect(()=>{void load();},[load]);

  const days=useMemo(()=>{const first=new Date(month.getFullYear(),month.getMonth(),1);const offset=(first.getDay()+6)%7;const count=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();return [...Array(offset).fill(null),...Array.from({length:count},(_,i)=>new Date(month.getFullYear(),month.getMonth(),i+1))];},[month]);
  const slotsByDate=useMemo(()=>{const m=new Map<string,Slot[]>();for(const s of data.slots){const k=dateKey(new Date(s.starts_at));m.set(k,[...(m.get(k)||[]),s]);}return m;},[data.slots]);
  const selectedSlots=slotsByDate.get(selected)||[];
  const today=dateKey(new Date());
  const completedToday=new Set(data.habits.filter(h=>h.completed&&h.log_date.slice(0,10)===today).map(h=>h.habit_key));
  const weekly=useMemo(()=>Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));const k=dateKey(d);const done=new Set(data.habits.filter(h=>h.completed&&h.log_date.slice(0,10)===k).map(h=>h.habit_key)).size;return {label:new Intl.DateTimeFormat("en-KE",{weekday:"short"}).format(d),value:Math.round(done/habits.length*100),done};}),[data.habits]);

  async function post(payload:Record<string,string>){const r=await fetch("/api/customer/wellbeing",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});const j=await r.json();if(!r.ok)throw new Error(j.error||"Please try again.");return j;}
  async function toggleHabit(key:string){setBusy(key);setError("");setNotice("");try{await post({action:"habit",habitKey:key});await load();}catch(e){setError(e instanceof Error?e.message:"Unable to update habit.");}finally{setBusy("");}}
  async function book(id:string){setBusy(id);setError("");setNotice("");try{await post({action:"book",slotId:id});setNotice("Your session is booked. You can find it in Upcoming sessions.");await load();}catch(e){setError(e instanceof Error?e.message:"Unable to book session.");}finally{setBusy("");}}

  return <div className="wellbeing-workspace">
    <section className="wellbeing-cover"><div className="wellbeing-cover-copy"><span className="wellbeing-kicker">YOUR WELLBEING, YOUR PACE</span><h2>Build habits.<br/><em>Find your balance.</em></h2><p>A calmer, more consistent you is built through small steps. Track your daily rhythm and connect with a professional when you need support.</p><a href="#discipline" className="wellbeing-cover-cta">View my progress ↓</a></div><div className="wellbeing-cover-mark"><span>✳</span><small>ONE DAY<br/>AT A TIME</small></div></section>

    <section className="wellbeing-section" id="discipline"><div className="wellbeing-section-heading"><div><span className="wellbeing-kicker">CONSISTENCY, NOT PERFECTION</span><h2>Your discipline tracker</h2><p>Mark the wellbeing actions you complete today. Your graph updates as you build your routine.</p></div><div className="wellbeing-today-count"><strong>{completedToday.size}/{habits.length}</strong><span>today</span></div></div>
      <div className="wellbeing-discipline-grid"><div className="wellbeing-habit-card"><div className="wellbeing-card-title"><strong>Today's small wins</strong><span>{completedToday.size===habits.length?"All done — lovely work":"One step at a time"}</span></div>{habits.map(h=><button key={h.key} className={completedToday.has(h.key)?"wellbeing-habit done":"wellbeing-habit"} onClick={()=>void toggleHabit(h.key)} disabled={!!busy}><span className="wellbeing-habit-icon">{h.icon}</span><span className="wellbeing-habit-copy"><strong>{h.label}</strong><small>{h.hint}</small></span><span className="wellbeing-check">{busy===h.key?"…":completedToday.has(h.key)?"✓":"+"}</span></button>)}</div>
      <div className="wellbeing-chart-card"><div className="wellbeing-card-title"><strong>Weekly consistency</strong><span>Last 7 days</span></div><div className="wellbeing-chart"><div className="wellbeing-ylabels"><span>100%</span><span>50%</span><span>0%</span></div><div className="wellbeing-bars">{weekly.map((d,i)=><div className="wellbeing-bar-column" key={i}><div className="wellbeing-bar-track"><div className="wellbeing-bar" style={{height:`${d.value}%`}} title={`${d.done} of 5 habits`}/></div><small>{d.label}</small></div>)}</div></div><div className="wellbeing-chart-foot"><strong>{Math.round(weekly.reduce((n,d)=>n+d.value,0)/7)}%</strong><span>average daily completion</span></div></div></div>
    </section>

    <section className="wellbeing-section"><div className="wellbeing-section-heading"><div><span className="wellbeing-kicker">PLAN AHEAD</span><h2>Your appointment calendar</h2><p>Choose an available time with an approved psychologist or wellbeing professional.</p></div></div>
      <div className="wellbeing-calendar-layout"><div className="wellbeing-calendar-card"><div className="wellbeing-calendar-top"><button onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()-1,1))} aria-label="Previous month">‹</button><strong>{new Intl.DateTimeFormat("en-KE",{month:"long",year:"numeric"}).format(month)}</strong><button onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()+1,1))} aria-label="Next month">›</button></div><div className="wellbeing-calendar-grid">{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=><span className="wellbeing-weekday" key={d}>{d}</span>)}{days.map((d,i)=>d?<button key={dateKey(d)} className={`wellbeing-calendar-day ${selected===dateKey(d)?"selected":""} ${dateKey(d)===today?"today":""}`} onClick={()=>setSelected(dateKey(d))}><span>{d.getDate()}</span>{(slotsByDate.get(dateKey(d))||[]).length>0&&<i/>}</button>:<span key={`blank-${i}`}/>)}</div><div className="wellbeing-calendar-legend"><span><i/> Available sessions</span><span><b/> Selected date</span></div></div>
      <div className="wellbeing-slot-card"><div className="wellbeing-card-title"><strong>{new Intl.DateTimeFormat("en-KE",{weekday:"long",day:"numeric",month:"long"}).format(new Date(selected+"T12:00:00"))}</strong><span>{selectedSlots.length} available</span></div>{loading?<p className="wellbeing-empty">Loading availability…</p>:selectedSlots.length?selectedSlots.map(s=><div className="wellbeing-slot" key={s.id}><div><strong>{time(s.starts_at)}</strong><small>{s.practitioner_name} · {s.specialty}</small><em>{s.session_type==="online"?"Online consultation":"In-person session"}</em></div><button onClick={()=>void book(s.id)} disabled={!!busy}>{busy===s.id?"Booking…":"Book session"}</button></div>):<div className="wellbeing-empty"><span>✳</span><strong>No sessions on this date</strong><p>Choose a date marked with a dot to see available appointments.</p></div>}</div></div>
    </section>

    <section className="wellbeing-section"><div className="wellbeing-section-heading"><div><span className="wellbeing-kicker">YOUR CARE TEAM</span><h2>Meet the psychologists</h2><p>Book a confidential session with an approved professional when appointments become available.</p></div></div>
      {data.practitioners.length?<div className="wellbeing-practitioner-grid">{data.practitioners.map(p=><article className="wellbeing-practitioner" key={p.auth_user_id}><span className="wellbeing-practitioner-avatar">{p.full_name.split(/\s+/).map(x=>x[0]).slice(0,2).join("").toUpperCase()}</span><div><strong>{p.full_name}</strong><small>{p.specialty}{p.years_experience? ` · ${p.years_experience} years' experience`:""}</small><p>{p.biography||"Wellbeing professional on the Wellnest care team."}</p></div></article>)}</div>:<div className="wellbeing-professional-empty"><span>♡</span><div><strong>Our psychology appointments are being prepared</strong><p>There are no approved psychologists with published appointment times yet. Once a psychologist on the Wellnest team publishes availability, you’ll be able to book directly from this calendar.</p></div></div>}
    </section>

    <section className="wellbeing-section"><div className="wellbeing-section-heading"><div><span className="wellbeing-kicker">YOUR BOOKINGS</span><h2>Upcoming sessions</h2></div></div>{data.appointments.length?<div className="wellbeing-bookings">{data.appointments.map(a=><article className="wellbeing-booking" key={a.id}><div className="wellbeing-booking-date"><strong>{new Date(a.starts_at).getDate()}</strong><span>{new Intl.DateTimeFormat("en-KE",{month:"short"}).format(new Date(a.starts_at))}</span></div><div className="wellbeing-booking-info"><strong>{a.practitioner_name}</strong><small>{pretty(a.starts_at,{weekday:"long",day:"numeric",month:"long"})} · {time(a.starts_at)}</small><span>{a.specialty} · {a.session_type==="online"?"Online":"In person"} · {a.status}</span></div>{a.session_type==="online"&&a.meeting_url?<a className="wellbeing-join-button" href={a.meeting_url} target="_blank" rel="noreferrer">Join online session ↗</a>:<span className="wellbeing-waiting">{a.session_type==="online"?"Meeting link pending":"In-person session"}</span>}</article>)}</div>:<div className="wellbeing-empty wellbeing-empty-wide"><span>▦</span><strong>No sessions booked yet</strong><p>Available psychologist sessions will appear in the calendar above.</p></div>}</section>
    {error&&<div className="wellbeing-alert error">{error}</div>}{notice&&<div className="wellbeing-alert success">{notice}</div>}
  </div>;
}
