"use client";
import {useEffect,useState} from "react";import {supabase} from "@/lib/supabase";
export default function V(){const [rows,setR]=useState<any[]|null>(null);const [msg,setM]=useState("");
async function load(){const {data}=await supabase().from("verification_requests").select("id,kind,created_at,profiles:user_id(full_name)").eq("status","pending").order("created_at");setR(data||[])}
useEffect(()=>{load()},[]);
async function act(id:string,ok:boolean){const note=prompt(ok?"Note (optional)":"Reason for rejection")||null;const {error}=await supabase().rpc("admin_review_verification",{p_id:id,p_approve:ok,p_note:note});if(error)setM(error.message);else load()}
return(<div className="p-4 space-y-2"><h1 className="text-2xl font-bold">Verification requests</h1><p className="text-xs text-slate">Review manually. Only approve after you have checked the person's documents outside NEXORA or via a connected provider.</p>{msg&&<p className="text-red-400 text-sm">{msg}</p>}
{!rows?<p className="text-slate">Loading…</p>:rows.length===0?<p className="text-slate text-center py-6">No pending requests.</p>:rows.map(r=><div key={r.id} className="bg-surface rounded-xl p-3 flex justify-between items-center"><div><b>{r.profiles?.full_name||"User"}</b><p className="text-xs text-slate">{r.kind} · {new Date(r.created_at).toLocaleDateString()}</p></div>
<div className="flex gap-2"><button onClick={()=>act(r.id,true)} className="bg-teal text-navy rounded-lg px-3 py-1 text-sm font-semibold">Approve</button><button onClick={()=>act(r.id,false)} className="border rounded-lg px-3 py-1 text-sm">Reject</button></div></div>)}</div>)}
