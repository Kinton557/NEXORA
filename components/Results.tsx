"use client";
import {useEffect,useState} from "react";import {search,Q,Listing} from "@/lib/data";import {DIVS,KEYS} from "@/lib/divisions";import ListingCard from "./ListingCard";
export default function Results({p,grouped=false,variant="grid"}:{p:Q;grouped?:boolean;variant?:"grid"|"row"}){const [s,setS]=useState<{items:Listing[];demo:boolean}|null>(null);const k=JSON.stringify(p);
useEffect(()=>{setS(null);search(p).then(setS)},[k]);
const grid="grid gap-4 sm:grid-cols-2 lg:grid-cols-3";
if(!s)return <div className={grid}>{[0,1,2].map(i=><div key={i} className="h-60 rounded-3xl bg-surface animate-pulse"/>)}</div>;
const banner=s.demo&&<p className="text-xs bg-teal/15 rounded-xl p-3 mb-3">Demo mode: sample listings are shown. Connect Supabase to see real ones.</p>;
if(s.items.length===0)return <div>{banner}<div className="text-center py-14 text-slate"><p className="text-lg">No results</p><p className="text-sm">Try fewer filters or a different word.</p></div></div>;
if(grouped&&!p.division)return <div className="space-y-6">{banner}{KEYS.map(k=>{const it=s.items.filter(x=>x.division===k);return it.length>0&&<section key={k}><h2 className="font-semibold mb-3">{DIVS[k].label} <span className="text-slate text-sm font-normal">· {it.length}</span></h2><div className={grid}>{it.map(l=><ListingCard key={l.id} l={l}/>)}</div></section>})}</div>;
return <div>{banner}<div className={variant==="row"?"space-y-3":grid}>{s.items.map(l=><ListingCard key={l.id} l={l} variant={variant}/>)}</div></div>}
