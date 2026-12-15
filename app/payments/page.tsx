"use client";
import {useEffect,useState} from "react";import Link from "next/link";import {supabase,configured} from "@/lib/supabase";import {useUser} from "@/lib/useUser";
export default function P(){const {user,ready}=useUser();const [rows,setR]=useState<any[]|null>(null);const [sub,setSub]=useState<any>(null);
async function load(){const s=supabase();setR((await s.from("payments").select("*").eq("user_id",user!.id).order("created_at",{ascending:false})).data||[]);
setSub((await s.from("subscriptions").select("*,plans(name)").eq("user_id",user!.id).eq("status","active").gt("current_period_end",new Date().toISOString()).limit(1)).data?.[0]||null)}
useEffect(()=>{if(user)load()},[user]);
if(!ready)return <p className="p-4 text-slate">Loading…</p>;if(!configured||!user)return <p className="p-4">Please <Link className="text-teal underline" href="/signin">sign in</Link>.</p>;
return(<div className="p-4 space-y-2"><h1 className="text-2xl font-bold">Payments and subscription</h1>
<div className="bg-surface rounded-xl p-3 text-sm">Current plan: <b>{sub?.plans?.name||"Free"}</b>{sub&&<span className="text-slate"> · renews {new Date(sub.current_period_end).toLocaleDateString()}</span>} <Link href="/plans" className="text-teal ml-2">Plans</Link></div>
<button onClick={load} className="text-xs text-teal underline">Refresh status</button>
{!rows?<p className="text-slate">Loading…</p>:rows.length===0?<p className="text-slate text-center py-6">No payments yet.</p>:rows.map(x=><div key={x.id} className="bg-surface rounded-xl p-3 flex justify-between text-sm"><div><b>{x.purpose}</b><p className="text-xs text-slate">{new Date(x.created_at).toLocaleDateString()} · {x.status}</p></div>
<div className="text-right"><b>{x.currency} {x.amount}</b>{x.status==="paid"&&<Link href={`/receipt/${x.id}`} className="block text-xs text-teal">Receipt</Link>}</div></div>)}
<p className="text-xs text-slate">A payment is only marked paid after the provider confirms it. Pending means we are still waiting.</p></div>)}
