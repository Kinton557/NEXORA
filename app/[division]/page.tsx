"use client";
import {useParams,notFound} from "next/navigation";import Link from "next/link";import {useState} from "react";
import {DIVS} from "@/lib/divisions";import Results from "@/components/Results";import Icon from "@/components/Icon";
const chip=(on:boolean)=>`shrink-0 rounded-full px-4 py-1.5 text-sm border transition ${on?"bg-teal text-navy font-semibold border-teal":"bg-surface hover:border-teal/60"}`;
export default function Division(){const {division}=useParams<{division:string}>();const D=DIVS[division];const [q,setQ]=useState("");const [cat,setCat]=useState("");const [fv,setFv]=useState("");const [max,setMax]=useState("");
if(!D)notFound();
return(<div className="p-4 md:p-0 md:pt-6 space-y-5">
<div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${D.accent} p-6 space-y-4`}><Icon name={D.icon} size={120} className="absolute -right-4 -bottom-4 text-white/20"/>
<div className="relative"><p className="text-xs uppercase tracking-widest text-white/80">NEXORA</p><h1 className="text-3xl font-extrabold">{D.label}</h1><p className="text-white/90">{D.blurb}</p></div>
<label className="relative flex items-center gap-2 bg-canvas/70 backdrop-blur rounded-2xl px-4 py-3"><Icon name="search" size={18}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder={`Search ${D.label}`} className="bg-transparent flex-1 outline-none"/></label></div>
<div className="flex gap-2 overflow-x-auto no-scrollbar">{["",...D.categories].map(c=><button key={c} onClick={()=>setCat(c)} className={chip(cat===c)}>{c||"All"}</button>)}</div>
<div className="flex gap-2 overflow-x-auto no-scrollbar items-center">{D.filter&&<>{["",...D.filter.options].map(o=><button key={o} onClick={()=>setFv(o)} className={chip(fv===o)}>{o||"Any "+D.filter!.label.toLowerCase()}</button>)}</>}
<input value={max} inputMode="numeric" onChange={e=>setMax(e.target.value.replace(/\D/g,""))} placeholder="Max price (USD)" className="shrink-0 w-40 rounded-full border bg-surface px-4 py-1.5 text-sm"/></div>
<Results p={{q,division,categories:cat?[cat]:undefined,detail:fv&&D.filter?{k:D.filter.k,v:fv}:undefined,maxPrice:max?Number(max):undefined}}/>
<Link href={`/post/${division}`} className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-teal/50 text-teal p-4 font-semibold"><Icon name="plus" size={18}/>Post a {D.noun.toLowerCase()}</Link></div>)}
