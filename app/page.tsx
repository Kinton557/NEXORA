"use client";
import Link from "next/link";import {useRouter} from "next/navigation";import {useEffect,useState} from "react";
import {supabase,configured} from "@/lib/supabase";import {DIVS,KEYS} from "@/lib/divisions";import Icon from "@/components/Icon";import Row from "@/components/Row";
const HERO:[string,string,string][]=[["learn","Learn a skill. Earn a certificate.","Start learning"],["careers","Find roles that fit you.","Browse jobs"],["property","Your next home is here.","View properties"],["market","Buy and sell with trust.","Open the market"]];
export default function Home(){const r=useRouter();const [name,setName]=useState("Guest");const [cats,setCats]=useState<string[]>([]);
useEffect(()=>{try{if(!localStorage.getItem("nx_seen")){r.replace("/welcome");return}}catch{}
if(!configured)return;const s=supabase();s.auth.getUser().then(async({data:{user}})=>{if(!user)return;setName(user.user_metadata?.full_name||user.email?.split("@")[0]||"there");
const {data}=await s.from("saved_items").select("listings(category)").eq("user_id",user.id).limit(20);setCats(Array.from(new Set((data||[]).map((x:any)=>x.listings?.category).filter(Boolean))) as string[])})},[]);
return(<div className="p-4 md:p-0 md:pt-6 space-y-7">
<header className="flex items-center gap-3"><Link href="/profile" className="w-11 h-11 rounded-full bg-gradient-to-br from-teal to-violet-500 grid place-items-center font-bold text-navy">{name[0]?.toUpperCase()}</Link>
<div><p className="text-xs text-slate">Welcome back</p><p className="font-semibold">{name}</p></div>
<Link href="/notifications" aria-label="Notifications" className="ml-auto w-11 h-11 rounded-full bg-surface border grid place-items-center"><Icon name="bell" size={20}/></Link></header>
<Link href="/explore" className="flex items-center gap-3 bg-surface border rounded-2xl px-4 py-4 text-slate hover:border-teal/60 transition"><Icon name="search" size={20}/>What are you looking for?</Link>
<div className="flex gap-3 overflow-x-auto snap-x no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">{HERO.map(([k,t,c])=><Link key={k} href={"/"+k} className={`snap-start shrink-0 w-[85%] sm:w-[48%] md:w-[32%] h-44 rounded-3xl p-5 relative overflow-hidden bg-gradient-to-br ${DIVS[k].accent} flex flex-col justify-between`}>
<Icon name={DIVS[k].icon} size={90} className="absolute -right-3 -bottom-3 text-white/25"/><p className="text-2xl font-extrabold leading-tight max-w-[80%] relative">{t}</p><span className="relative self-start bg-white text-navy rounded-full px-4 py-1.5 text-sm font-semibold">{c}</span></Link>)}</div>
<section><h2 className="font-semibold text-lg mb-3">Explore NEXORA</h2><div className="grid grid-cols-3 md:grid-cols-6 gap-3">{KEYS.map(k=><Link key={k} href={"/"+k} className="bg-surface border rounded-2xl p-3 flex flex-col items-center gap-2 hover:border-teal/60 transition">
<span className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${DIVS[k].accent} grid place-items-center`}><Icon name={DIVS[k].icon} size={24}/></span><span className="text-xs font-medium">{DIVS[k].label}</span></Link>)}</div></section>
{!configured&&<p className="text-xs bg-teal/15 rounded-xl p-3">Demo mode: sample listings are shown until Supabase is connected.</p>}
<Row title={cats.length?"Recommended for you":"Fresh on NEXORA"} href="/explore" p={cats.length?{categories:cats}:{}}/>
<Row title="Popular courses" href="/learn" p={{division:"learn"}}/><Row title="Recent jobs" href="/careers" p={{division:"careers"}}/>
<Row title="Featured properties" href="/property" p={{division:"property"}}/><Row title="Rentals" href="/rentals" p={{division:"rentals"}}/>
<Row title="Recommended services" href="/services" p={{division:"services"}}/><Row title="Trending products" href="/market" p={{division:"market"}}/>
<footer className="text-xs text-slate text-center py-6 space-x-4"><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><span>© NEXORA</span></footer></div>)}
