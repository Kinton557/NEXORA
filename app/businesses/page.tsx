"use client";
import {useEffect,useState} from "react";import {supabase,configured} from "@/lib/supabase";
export default function Bs(){const [rows,setR]=useState<any[]|null>(null);const [q,setQ]=useState("");
useEffect(()=>{if(!configured){setR([]);return}supabase().from("business_profiles").select("*,profiles:user_id(kyc_status)").order("created_at",{ascending:false}).limit(100).then(({data})=>setR(data||[]))},[]);
const f=(rows||[]).filter(x=>!q||(x.name+" "+(x.description||"")+" "+(x.location||"")).toLowerCase().includes(q.toLowerCase()));
return(<div className="p-4 space-y-2"><h1 className="text-2xl font-bold">Businesses</h1><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search businesses" className="w-full rounded-xl border p-3 bg-surface"/>
{!rows?<p className="text-slate">Loading…</p>:f.length===0?<p className="text-slate text-center py-8">{configured?"No businesses yet.":"Connect Supabase to see businesses."}</p>:f.map(x=><div key={x.user_id} className="bg-surface rounded-xl p-3 space-y-1"><b>{x.name}</b>{x.profiles?.kyc_status==="verified"&&<span className="ml-2 text-xs bg-teal/25 rounded-full px-2">Verified owner</span>}
<p className="text-xs text-slate">{x.location}</p><p className="text-sm">{x.description}</p>{x.website&&<a href={x.website} target="_blank" rel="noopener noreferrer" className="text-teal text-sm underline">Website</a>}</div>)}</div>)}
