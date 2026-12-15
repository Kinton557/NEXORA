"use client";
import {useEffect,useState} from "react";import {useParams} from "next/navigation";import {supabase} from "@/lib/supabase";
export default function Receipt(){const {id}=useParams<{id:string}>();const [p,setP]=useState<any>(undefined);
useEffect(()=>{supabase().from("payments").select("*,plans(name)").eq("id",id).eq("status","paid").single().then(({data})=>setP(data||null))},[id]);
if(p===undefined)return <p className="p-4 text-slate">Loading…</p>;if(!p)return <p className="p-4">Receipt not available. Only confirmed payments have receipts.</p>;
return(<div className="p-6 space-y-2 bg-surface m-4 rounded-2xl shadow"><b className="text-xl">NEXORA receipt</b><p className="text-sm">No. {p.receipt_no}</p><p className="text-sm">Date: {new Date(p.paid_at).toLocaleString()}</p>
<p className="text-sm">Item: {p.purpose}{p.plans?.name?` (${p.plans.name})`:""}</p><p className="text-lg font-bold">{p.currency} {p.amount}</p><p className="text-xs text-slate">Provider: {p.provider}. Ref: {p.provider_ref}</p>
<button onClick={()=>window.print()} className="border rounded-xl px-4 py-2 text-sm print:hidden">Print</button></div>)}
