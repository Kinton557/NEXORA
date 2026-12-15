"use client";
import {useState} from "react";import {DIVS,KEYS} from "@/lib/divisions";import Results from "@/components/Results";import Icon from "@/components/Icon";
const SUG=["Graphic designer","Electrician","House for rent","Toyota","Web development","Laptop"];
const chip=(on:boolean)=>`shrink-0 rounded-full px-4 py-1.5 text-sm border transition ${on?"bg-teal text-navy font-semibold border-teal":"bg-surface hover:border-teal/60"}`;
export default function Explore(){const [q,setQ]=useState("");const [div,setDiv]=useState("");const [loc,setLoc]=useState("");const [max,setMax]=useState("");
return(<div className="p-4 md:p-0 md:pt-6 space-y-4"><h1 className="text-3xl font-extrabold">Explore</h1>
<label className="flex items-center gap-3 bg-surface border rounded-2xl px-4 py-4 focus-within:border-teal"><Icon name="search" size={20} className="text-slate"/><input autoFocus value={q} onChange={e=>setQ(e.target.value)} placeholder="What are you looking for?" className="bg-transparent flex-1 outline-none"/></label>
{!q&&<div className="flex gap-2 flex-wrap">{SUG.map(s=><button key={s} onClick={()=>setQ(s)} className="text-sm rounded-full bg-surface2 px-3 py-1">{s}</button>)}</div>}
<div className="flex gap-2 overflow-x-auto no-scrollbar">{["",...KEYS].map(k=><button key={k} onClick={()=>setDiv(k)} className={chip(div===k)}>{k?DIVS[k].label:"All"}</button>)}</div>
<div className="grid grid-cols-2 gap-3 max-w-md"><input value={loc} onChange={e=>setLoc(e.target.value)} placeholder="Location" className="rounded-xl border bg-surface p-3"/><input value={max} inputMode="numeric" onChange={e=>setMax(e.target.value.replace(/\D/g,""))} placeholder="Max price (USD)" className="rounded-xl border bg-surface p-3"/></div>
<Results grouped p={{q,division:div||undefined,location:loc,maxPrice:max?Number(max):undefined}}/></div>)}
