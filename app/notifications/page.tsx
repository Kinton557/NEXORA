"use client";
import {useEffect,useState} from "react";import Link from "next/link";import {supabase,configured} from "@/lib/supabase";import {useUser} from "@/lib/useUser";
export default function N(){const {user,ready}=useUser();const [n,setN]=useState<any[]|null>(null);
async function load(){const {data}=await supabase().from("notifications").select("*").eq("user_id",user!.id).order("created_at",{ascending:false}).limit(50);setN(data||[])}
useEffect(()=>{if(user)load()},[user]);
async function readAll(){await supabase().from("notifications").update({read_at:new Date().toISOString()}).eq("user_id",user!.id).is("read_at",null);load()}
if(!ready)return <p className="p-4 text-slate">Loading…</p>;if(!configured||!user)return <p className="p-4">Please <Link className="text-teal underline" href="/signin">sign in</Link>.</p>;
return(<div className="p-4 space-y-2"><div className="flex justify-between items-center"><h1 className="text-2xl font-bold">Notifications</h1><button onClick={readAll} className="text-xs text-teal">Mark all read</button></div>
<p className="text-xs text-slate">In-app only. Push notifications need Firebase credentials.</p>
{!n?<p className="text-slate">Loading…</p>:n.length===0?<p className="text-slate text-center py-8">Nothing new.</p>:n.map(x=><Link key={x.id} href={x.link||"#"} className={`block rounded-2xl p-3 ${x.read_at?"bg-surface":"bg-teal/15"}`}><b className="text-sm">{x.title}</b><p className="text-sm text-slate">{x.body}</p></Link>)}</div>)}
