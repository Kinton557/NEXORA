"use client";
import {useEffect,useState} from "react";import {useRouter} from "next/navigation";import Logo from "@/components/Logo";
const PILLS:[string,string][]=[["Entrepreneurship","bg-lime text-navy"],["Sales","bg-surface2"],["Design","bg-violet-600"],["Programming","bg-surface2"],["Cybersecurity","bg-lime text-navy"],["Marketing","bg-violet-600"],["Trades","bg-surface2"],["Accounting","bg-teal text-navy"]];
const SLIDES=[{t:"Learn skills that open doors",d:"Courses, certificates and a skills directory built for ambitious people.",v:"learn"},{t:"Find roles that fit you",d:"Jobs, freelance work and internships. Apply and track every application.",v:"careers"},{t:"Buy, rent, hire and trade with trust",d:"Property, rentals, services and a marketplace, all under one account.",v:"market"}];
function Skyline(){return(<svg viewBox="0 0 360 120" className="w-full" aria-hidden="true"><g fill="#16294A">{[[10,60,28],[42,40,26],[72,70,30],[108,50,24],[136,30,30],[236,45,28],[268,65,26],[298,35,32],[334,70,24]].map(([x,y,w],i)=><rect key={i} x={x} y={y} width={w} height={120-y}/>)}</g>
<rect x="182" y="10" width="6" height="110" fill="#16294A"/><ellipse cx="185" cy="40" rx="14" ry="9" fill="#16294A"/><rect x="170" y="34" width="30" height="6" fill="#16294A"/>
<g fill="#37D6B0" opacity=".55">{[[16,70],[22,84],[48,52],[54,66],[78,80],[84,94],[114,60],[142,42],[148,58],[242,56],[274,76],[304,48],[310,64],[340,82]].map(([x,y],i)=><rect key={i} x={x} y={y} width="3" height="3"/>)}</g></svg>)}
export default function Welcome(){const r=useRouter();const [i,setI]=useState(-1);
useEffect(()=>{const t=setTimeout(()=>setI(0),2400);return()=>clearTimeout(t)},[]);
const done=(to:string)=>{try{localStorage.setItem("nx_seen","1")}catch{}r.push(to)};
if(i<0)return(<div className="fixed inset-0 bg-gradient-to-b from-[#0E2A5C] via-canvas to-canvas flex flex-col items-center justify-between overflow-hidden">
<div className="absolute -left-24 -top-24 w-80 h-80 rounded-full bg-teal/30 blur-2xl"/>
<div className="flex-1 grid place-items-center z-10"><div className="text-center rise"><div className="flex justify-center mb-4"><Logo size={96} mark/></div><h1 className="text-5xl font-extrabold tracking-wide">NEXORA</h1><p className="mt-3 text-slate text-lg">Everything. Connected.</p></div></div>
<div className="w-full max-w-md px-8 pb-8 z-10"><Skyline/><div className="h-1.5 bg-surface2 rounded-full overflow-hidden mt-4"><div className="h-full bg-teal rounded-full" style={{animation:"load 2.3s ease-out forwards"}}/></div>
<p className="text-center text-xs text-slate mt-4 tracking-wide">Learn • Work • Discover • Trade • Grow</p></div></div>);
const S=SLIDES[i];const last=i===SLIDES.length-1;
return(<div className="fixed inset-0 bg-canvas flex flex-col md:items-center md:justify-center">
<div className="w-full md:max-w-md flex-1 md:flex-none md:h-[44rem] flex flex-col md:rounded-[2.5rem] md:border overflow-hidden md:shadow-2xl">
<div className="flex gap-1.5 p-5">{SLIDES.map((_,k)=><div key={k} className={`h-1 flex-1 rounded-full ${k<=i?"bg-teal":"bg-surface2"}`}/>)}<button onClick={()=>done("/")} className="ml-3 text-sm text-slate">Skip</button></div>
<div className="flex-1 relative mx-5 rounded-3xl overflow-hidden grid place-items-center" key={i}>
{S.v==="learn"&&<div className="absolute inset-0 bg-surface p-4 flex flex-wrap content-center justify-center gap-3 rise">{PILLS.map(([t,c],k)=><span key={t} className={`${c} rounded-full px-4 py-2 text-sm font-medium`} style={{transform:`rotate(${(k%3-1)*6}deg)`}}>{t}</span>)}</div>}
{S.v==="careers"&&<div className="absolute inset-0 bg-gradient-to-br from-violet-600 via-indigo-500 to-teal p-6 grid content-center gap-4 rise">{[["Product Designer","Remote","$450"],["Frontend Developer","Harare","$520"],["Electrician","Bulawayo","$300"]].map(([a,b,c],k)=><div key={a} className="bg-white text-navy rounded-2xl p-4 shadow-xl flex justify-between" style={{transform:`rotate(${(k-1)*3}deg) translateX(${(k-1)*14}px)`}}><div><b>{a}</b><p className="text-xs text-slate">{b}</p></div><b>{c}</b></div>)}</div>}
{S.v==="market"&&<div className="absolute inset-0 bg-gradient-to-br from-amber-500 to-orange-600 p-6 grid grid-cols-2 gap-3 content-center rise">{[["3-bed house","$185,000"],["Toyota Hilux","$90 / day"],["Graphic designer","from $30"],["Samsung A54","$230"]].map(([a,b])=><div key={a} className="bg-canvas/80 backdrop-blur rounded-2xl p-4"><p className="text-xs text-slate">NEXORA</p><b className="block">{a}</b><span className="text-teal font-bold text-sm">{b}</span></div>)}</div>}</div>
<div className="p-6 space-y-3"><h1 className="text-3xl font-extrabold leading-tight">{S.t}</h1><p className="text-slate">{S.d}</p>
{last?<div className="grid gap-2 pt-2"><button onClick={()=>done("/signup")} className="rounded-2xl bg-ink text-navy font-bold p-4">Get started</button><button onClick={()=>done("/")} className="rounded-2xl bg-surface2 p-4 font-semibold">I'll do this later</button></div>
:<button onClick={()=>setI(i+1)} className="w-full rounded-2xl bg-teal text-navy font-bold p-4 mt-2">Next</button>}</div></div></div>)}
