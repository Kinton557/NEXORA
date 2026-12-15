"use client";
import {useEffect,useState} from "react";import Link from "next/link";import {supabase} from "@/lib/supabase";import {KEYS,DIVS} from "@/lib/divisions";
export default function Ls(){const [rows,setR]=useState<any[]|null>(null);const [q,setQ]=useState("");const [d,setD]=useState("");const [msg,setM]=useState("");
async function load(){let x=supabase().from("listings").select("id,title,division,status,featured,location,created_at").order("created_at",{ascending:false}).limit(100);if(d)x=x.eq("division",d);if(q.trim())x=x.ilike("title",`%${q.replace(/[%,()]/g," ").trim()}%`);const {data}=await x;setR(data||[])}
useEffect(()=>{load()},[d,q]);
async function upd(id:string,patch:any){const {error}=await supabase().from("listings").update(patch).eq("id",id);if(error)setM(error.message);else load()}
async function del(id:string){if(!confirm("Delete permanently?"))return;const {error}=await supabase().from("listings").delete().eq("id",id);if(error)setM(error.message);else load()}
return(<div className="p-4 space-y-2"><h1 className="text-2xl font-bold">Listings</h1>
<input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search title" className="w-full rounded-xl border p-3 bg-surface"/>
<select value={d} onChange={e=>setD(e.target.value)} className="rounded-xl border p-2 bg-surface"><option value="">All divisions</option>{KEYS.map(k=><option key={k} value={k}>{DIVS[k].label}</option>)}</select>{msg&&<p className="text-red-400 text-sm">{msg}</p>}
{!rows?<p className="text-slate">Loading…</p>:rows.length===0?<p className="text-slate text-center py-6">No listings.</p>:rows.map(x=><div key={x.id} className="bg-surface rounded-xl p-3 space-y-1"><Link href={`/listing/${x.id}`} className="font-semibold">{x.title}</Link>
<p className="text-xs text-slate">{DIVS[x.division]?.label} · {x.status}{x.featured?" · ★ featured":""}</p>
<div className="flex gap-2 text-xs flex-wrap"><button onClick={()=>upd(x.id,{status:x.status==="hidden"?"published":"hidden"})} className="border rounded-full px-3 py-1">{x.status==="hidden"?"Unhide":"Hide"}</button>
<button onClick={()=>upd(x.id,{featured:!x.featured})} className="border rounded-full px-3 py-1">{x.featured?"Unfeature":"Feature"}</button><button onClick={()=>del(x.id)} className="border border-red-400 text-red-400 rounded-full px-3 py-1">Delete</button></div></div>)}</div>)}
