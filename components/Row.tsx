"use client";
import {useEffect,useState} from "react";import Link from "next/link";import {search,Q,Listing} from "@/lib/data";import ListingCard from "./ListingCard";
export default function Row({title,href,p}:{title:string;href:string;p:Q}){const [s,setS]=useState<{items:Listing[]}|null>(null);const k=JSON.stringify(p);
useEffect(()=>{setS(null);search({...p,limit:8}).then(setS)},[k]);
return(<section className="space-y-3"><div className="flex items-center justify-between"><h2 className="font-semibold text-lg">{title}</h2><Link href={href} className="text-sm text-teal">View all</Link></div>
<div className="flex gap-3 overflow-x-auto snap-x no-scrollbar pb-2 -mx-4 px-4 md:mx-0 md:px-0">{!s?[0,1,2].map(i=><div key={i} className="w-64 h-60 shrink-0 rounded-3xl bg-surface animate-pulse"/>):s.items.length===0?<p className="text-sm text-slate py-6">Nothing here yet. Be the first to post.</p>:s.items.map(l=><ListingCard key={l.id} l={l} variant="tile"/>)}</div></section>)}
