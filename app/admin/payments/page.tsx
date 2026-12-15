"use client";
import {useEffect,useState} from "react";import {supabase} from "@/lib/supabase";
export default function P(){const [rows,setR]=useState<any[]|null>(null);
useEffect(()=>{supabase().from("payments").select("id,purpose,amount,currency,provider,status,receipt_no,created_at,profiles:user_id(full_name)").order("created_at",{ascending:false}).limit(100).then(({data})=>setR(data||[]))},[]);
return(<div className="p-4 space-y-2"><h1 className="text-2xl font-bold">Payments</h1>
{!rows?<p className="text-slate">Loading…</p>:rows.length===0?<p className="text-slate text-center py-6">No payments yet. Payments stay empty until a provider is configured.</p>:rows.map(x=><div key={x.id} className="bg-surface rounded-xl p-3 text-sm flex justify-between"><div><b>{x.profiles?.full_name||"User"}</b><p className="text-xs text-slate">{x.purpose} · {x.provider} · {new Date(x.created_at).toLocaleDateString()}</p></div><div className="text-right"><b>{x.currency} {x.amount}</b><p className="text-xs">{x.status}</p></div></div>)}</div>)}
