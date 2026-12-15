"use client";
import {useEffect,useState} from "react";import Link from "next/link";import {supabase} from "@/lib/supabase";
export default function R(){const [rows,setR]=useState<any[]|null>(null);const [msg,setM]=useState("");
async function load(){const {data}=await supabase().from("reports").select("id,reason,created_at,listing_id,listings(title),profiles:reporter_id(full_name)").eq("status","open").order("created_at");setR(data||[])}
useEffect(()=>{load()},[]);
async function act(r:any,a:"hide"|"dismiss"|"resolve"){const s=supabase();let e;
if(a==="hide"&&r.listing_id)e=(await s.from("listings").update({status:"hidden"}).eq("id",r.listing_id)).error;
if(!e)e=(await s.from("reports").update({status:a==="dismiss"?"dismissed":"resolved"}).eq("id",r.id)).error;if(e)setM(e.message);else load()}
return(<div className="p-4 space-y-2"><h1 className="text-2xl font-bold">Reports and complaints</h1>{msg&&<p className="text-red-400 text-sm">{msg}</p>}
{!rows?<p className="text-slate">Loading…</p>:rows.length===0?<p className="text-slate text-center py-6">No open reports.</p>:rows.map(r=><div key={r.id} className="bg-surface rounded-xl p-3 space-y-1 text-sm">
<Link href={`/listing/${r.listing_id}`} className="font-semibold">{r.listings?.title||"(deleted listing)"}</Link><p>{r.reason}</p><p className="text-xs text-slate">by {r.profiles?.full_name||"user"}</p>
<div className="flex gap-2 text-xs"><button onClick={()=>act(r,"hide")} className="border rounded-full px-3 py-1">Hide listing and resolve</button><button onClick={()=>act(r,"resolve")} className="border rounded-full px-3 py-1">Resolve</button><button onClick={()=>act(r,"dismiss")} className="border rounded-full px-3 py-1">Dismiss</button></div></div>)}</div>)}
