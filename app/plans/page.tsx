"use client";
import {useEffect,useState} from "react";import {supabase,configured} from "@/lib/supabase";
export default function Plans(){const [plans,setP]=useState<any[]|null>(null);const [msg,setM]=useState("");const [busy,setB]=useState("");
useEffect(()=>{if(!configured){setP([]);return}supabase().from("plans").select("*").eq("active",true).order("id").then(({data})=>setP(data||[]))},[]);
async function go(id:string){setM("");setB(id);const r=await fetch("/api/payments/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({plan_id:id})});const j=await r.json();setB("");if(j.url)location.href=j.url;else setM(j.error||"Something went wrong.")}
return(<div className="p-4 space-y-3"><h1 className="text-2xl font-bold">Plans</h1><p className="text-sm text-slate">One NEXORA account. Upgrade only if you need more.</p>{msg&&<p role="alert" className="text-sm bg-surface2 border rounded-xl p-3">{msg}</p>}
{!plans?<p className="text-slate">Loading…</p>:plans.length===0?<p className="text-slate">Connect Supabase to load plans.</p>:plans.map(p=><div key={p.id} className="bg-surface rounded-2xl shadow-sm p-4 space-y-2"><div className="flex justify-between"><div><b className="text-lg">{p.name}</b><p className="text-xs text-slate">{p.audience}</p></div>
<b>{p.id==="free"?"Free":p.price?`${p.currency} ${p.price}/${p.period}`:"Pricing soon"}</b></div>
<ul className="text-sm list-disc pl-5">{p.features.map((f:string)=><li key={f}>{f}</li>)}</ul>
{p.id!=="free"&&<button disabled={!p.price||busy===p.id} onClick={()=>go(p.id)} className="w-full bg-teal text-navy font-semibold rounded-xl p-3 disabled:opacity-40">{!p.price?"Not available yet":busy===p.id?"Starting…":"Subscribe"}</button>}</div>)}</div>)}
