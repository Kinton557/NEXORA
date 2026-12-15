"use client";
import {useEffect,useState} from "react";import {supabase} from "@/lib/supabase";
export default function C(){const [plans,setP]=useState<any[]>([]);const [set,setS]=useState<any[]>([]);const [msg,setM]=useState("");
async function load(){const s=supabase();setP((await s.from("plans").select("*").order("id")).data||[]);setS((await s.from("platform_settings").select("*").order("key")).data||[])}
useEffect(()=>{load()},[]);
async function savePlan(p:any){const price=p.price===""||p.price==null?null:Number(p.price);if(price!=null&&(isNaN(price)||price<0)){setM("Invalid price");return}
const {error}=await supabase().from("plans").update({price,currency:p.currency,active:p.active}).eq("id",p.id);setM(error?error.message:"Saved "+p.name)}
async function saveSet(x:any){const {error}=await supabase().from("platform_settings").update({value:x.value||null}).eq("key",x.key);setM(error?error.message:"Saved "+x.key)}
return(<div className="p-4 space-y-4"><h1 className="text-2xl font-bold">Plans and settings</h1><p className="text-xs text-slate">Leave a price empty to show "pricing coming soon" and block checkout for that plan.</p>{msg&&<p role="status" className="text-sm text-teal">{msg}</p>}
{plans.map((p,i)=><div key={p.id} className="bg-surface rounded-xl p-3 space-y-2"><b>{p.name}</b><div className="flex gap-2"><input value={p.price??""} inputMode="decimal" placeholder="Price" onChange={e=>setP(plans.map((x,j)=>j===i?{...x,price:e.target.value}:x))} className="w-24 rounded-lg border p-2"/>
<input value={p.currency} onChange={e=>setP(plans.map((x,j)=>j===i?{...x,currency:e.target.value.toUpperCase().slice(0,3)}:x))} className="w-16 rounded-lg border p-2"/>
<label className="text-sm flex items-center gap-1"><input type="checkbox" checked={p.active} onChange={e=>setP(plans.map((x,j)=>j===i?{...x,active:e.target.checked}:x))}/>Active</label><button onClick={()=>savePlan(p)} className="ml-auto bg-teal text-navy font-semibold rounded-lg px-3">Save</button></div></div>)}
<h2 className="font-semibold">Platform settings</h2>
{set.map((x,i)=><div key={x.key} className="bg-surface rounded-xl p-3 space-y-1"><b className="text-sm">{x.key}</b><p className="text-xs text-slate">{x.note}</p><div className="flex gap-2"><input value={x.value??""} onChange={e=>setS(set.map((y,j)=>j===i?{...y,value:e.target.value}:y))} className="flex-1 rounded-lg border p-2"/><button onClick={()=>saveSet(x)} className="bg-teal text-navy font-semibold rounded-lg px-3">Save</button></div></div>)}</div>)}
