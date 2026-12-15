"use client";
import {useEffect,useState} from "react";import Link from "next/link";import {supabase,configured} from "@/lib/supabase";import {useUser} from "@/lib/useUser";
export default function Inbox(){const {user,ready}=useUser();const [c,setC]=useState<any[]|null>(null);
useEffect(()=>{if(user)supabase().rpc("my_conversations").then(({data})=>setC(data||[]))},[user]);
if(!ready)return <p className="p-4 text-slate">Loading…</p>;if(!configured||!user)return <p className="p-4">Please <Link className="text-teal underline" href="/signin">sign in</Link> to see messages.</p>;
return(<div className="p-4 space-y-2"><h1 className="text-2xl font-bold">Inbox</h1>{!c?<p className="text-slate">Loading…</p>:c.length===0?<p className="text-slate py-8 text-center">No conversations yet. Contact a seller, agent or employer from any listing.</p>:
c.map(x=><Link key={x.id} href={`/inbox/${x.id}`} className="flex justify-between gap-2 bg-surface rounded-2xl shadow-sm p-3"><div className="min-w-0"><b className="block truncate">{x.other_name||"NEXORA user"} · {x.title}</b><span className="block text-sm text-slate truncate">{x.last_body||"No messages yet"}</span></div>
<div className="text-right text-xs text-slate shrink-0">{x.last_at&&new Date(x.last_at).toLocaleDateString()}{x.unread>0&&<span className="block mt-1 bg-teal text-navy rounded-full px-2 font-bold">{x.unread}</span>}</div></Link>)}</div>)}
