"use client";
import {useEffect,useState} from "react";import {supabase} from "@/lib/supabase";import {KEYS,DIVS} from "@/lib/divisions";
const cnt=async(t:string,f?:(q:any)=>any)=>{let q:any=supabase().from(t).select("*",{count:"exact",head:true});if(f)q=f(q);return (await q).count??0};
export default function Overview(){const [s,setS]=useState<Record<string,number>|null>(null);const [by,setBy]=useState<Record<string,number>>({});
useEffect(()=>{(async()=>{setS({Users:await cnt("profiles"),Listings:await cnt("listings"),"Pending verifications":await cnt("verification_requests",q=>q.eq("status","pending")),"Open reports":await cnt("reports",q=>q.eq("status","open")),"Paid payments":await cnt("payments",q=>q.eq("status","paid")),"Active subscriptions":await cnt("subscriptions",q=>q.eq("status","active"))});
const o:Record<string,number>={};for(const k of KEYS)o[k]=await cnt("listings",q=>q.eq("division",k));setBy(o)})()},[]);
if(!s)return <p className="p-4 text-slate">Loading…</p>;
return(<div className="p-4 space-y-4"><h1 className="text-2xl font-bold">Admin overview</h1>
<div className="grid grid-cols-2 gap-3">{Object.entries(s).map(([k,v])=><div key={k} className="bg-surface rounded-2xl shadow-sm p-4"><p className="text-3xl font-bold">{v}</p><p className="text-xs text-slate">{k}</p></div>)}</div>
<h2 className="font-semibold">Listings by division</h2><div className="grid grid-cols-3 gap-2">{KEYS.map(k=><div key={k} className="bg-surface rounded-xl p-3 text-center"><b>{by[k]??"…"}</b><p className="text-xs text-slate">{DIVS[k].label}</p></div>)}</div></div>)}
