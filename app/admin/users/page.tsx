"use client";
import {useEffect,useState} from "react";import {supabase} from "@/lib/supabase";
export default function U(){const [rows,setR]=useState<any[]|null>(null);const [q,setQ]=useState("");const [msg,setM]=useState("");
async function load(){const s=supabase();const [p,r]=await Promise.all([s.from("profiles").select("id,full_name,location,kyc_status,suspended,created_at").order("created_at",{ascending:false}).limit(200),s.from("user_roles").select("user_id,role")]);
const m:Record<string,string[]>={};(r.data||[]).forEach((x:any)=>(m[x.user_id]=[...(m[x.user_id]||[]),x.role]));setR((p.data||[]).map((x:any)=>({...x,roles:m[x.id]||[]})))}
useEffect(()=>{load()},[]);
async function sus(x:any){if(!confirm(`${x.suspended?"Restore":"Suspend"} ${x.full_name||"this user"}?`))return;const r=await fetch("/api/admin/suspend",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({user_id:x.id,suspend:!x.suspended})});const j=await r.json();if(j.error)setM(j.error);else{setM("");load()}}
const f=(rows||[]).filter(x=>!q||(x.full_name||"").toLowerCase().includes(q.toLowerCase()));
return(<div className="p-4 space-y-2"><h1 className="text-2xl font-bold">Users</h1><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search by name" className="w-full rounded-xl border p-3 bg-surface"/>{msg&&<p className="text-red-400 text-sm">{msg}</p>}
{!rows?<p className="text-slate">Loading…</p>:f.length===0?<p className="text-slate text-center py-6">No users found.</p>:f.map(x=><div key={x.id} className="bg-surface rounded-xl p-3 text-sm flex justify-between gap-2"><div><b>{x.full_name||"(no name)"}</b> <span className="text-xs text-slate">{x.location||""}</span>{x.suspended&&<span className="ml-2 text-xs bg-red-500/20 text-red-300 rounded-full px-2">Suspended</span>}
<p className="text-xs text-slate">KYC: {x.kyc_status} · Roles: {x.roles.join(", ")||"none"}</p></div><button onClick={()=>sus(x)} className="text-xs border rounded-full px-3 self-center">{x.suspended?"Restore":"Suspend"}</button></div>)}
<p className="text-xs text-slate">Suspending blocks sign-in. Their existing listings stay visible until you hide them in Listings.</p></div>)}
