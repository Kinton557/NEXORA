"use client";
import Link from "next/link";import {usePathname} from "next/navigation";import Icon from "./Icon";import Logo from "./Logo";import {DIVS,KEYS} from "@/lib/divisions";
const HIDE=["/welcome","/signin","/signup","/forgot"];
const SIDE:[string,string,string][]=[["/","Home","home"],["/explore","Explore","search"],...KEYS.map(k=>["/"+k,DIVS[k].label,DIVS[k].icon] as [string,string,string]),["/inbox","Inbox","chat"],["/notifications","Notifications","bell"],["/profile","Profile","user"]];
const BOT:[string,string,string][]=[["/","Home","home"],["/explore","Explore","search"],["/post","Post","plus"],["/inbox","Inbox","chat"],["/profile","Profile","user"]];
export default function Shell({children}:{children:React.ReactNode}){const p=usePathname();if(HIDE.includes(p))return <>{children}</>;
const on=(h:string)=>h==="/"?p==="/":p===h||p.startsWith(h+"/");
return(<div>
<aside className="hidden md:flex fixed inset-y-0 left-0 w-60 flex-col gap-1 bg-surface border-r p-4 z-40">
<Link href="/" className="flex items-center gap-3 mb-5 px-2"><Logo size={36}/><div><b className="tracking-wide">NEXORA</b><p className="text-[10px] text-slate">Everything. Connected.</p></div></Link>
{SIDE.map(([h,l,i])=><Link key={h} href={h} className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${on(h)?"bg-teal/15 text-teal font-semibold":"text-slate hover:bg-surface2 hover:text-ink"}`}><Icon name={i} size={19}/>{l}</Link>)}
<Link href="/post" className="mt-auto flex items-center justify-center gap-2 rounded-xl bg-teal text-navy font-bold py-3"><Icon name="plus" size={18}/>Post</Link></aside>
<main className="md:pl-60"><div className="max-w-5xl mx-auto pb-28 md:pb-12 md:px-6">{children}</div></main>
<nav className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-surface/95 backdrop-blur border-t flex items-end justify-around px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
{BOT.map(([h,l,i])=>h==="/post"?<Link key={h} href={h} aria-label="Post" className="-mt-7 w-14 h-14 rounded-full bg-teal text-navy grid place-items-center shadow-lg shadow-teal/30"><Icon name="plus" size={26}/></Link>
:<Link key={h} href={h} className={`flex flex-col items-center gap-0.5 text-[11px] px-3 py-1 ${on(h)?"text-teal font-semibold":"text-slate"}`}><Icon name={i} size={22}/>{l}</Link>)}</nav></div>)}
