"use client";
import {useEffect,useRef,useState} from "react";import {useParams} from "next/navigation";import {supabase} from "@/lib/supabase";import {useUser} from "@/lib/useUser";
export default function Chat(){const {id}=useParams<{id:string}>();const {user}=useUser();const [m,setM]=useState<any[]>([]);const [t,setT]=useState("");const [err,setErr]=useState("");const end=useRef<HTMLDivElement>(null);
async function load(){const s=supabase();const {data}=await s.from("messages").select("*").eq("conversation_id",id).order("created_at");setM(data||[]);
if(user)await s.from("messages").update({read_at:new Date().toISOString()}).eq("conversation_id",id).neq("sender_id",user.id).is("read_at",null)}
useEffect(()=>{if(!user)return;load();const i=setInterval(load,5000);return()=>clearInterval(i)},[user]);
useEffect(()=>{end.current?.scrollIntoView()},[m.length]);
async function send(e:React.FormEvent){e.preventDefault();const b=t.trim();if(!b||!user)return;setT("");
const {error}=await supabase().from("messages").insert({conversation_id:id,sender_id:user.id,body:b.slice(0,2000)});if(error){setErr(error.message);setT(b)}else{setErr("");load()}}
return(<div className="flex flex-col h-[calc(100vh-6rem)] p-4"><div className="flex-1 overflow-y-auto space-y-2">{m.map(x=>{const me=x.sender_id===user?.id;return(
<div key={x.id} className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${me?"ml-auto bg-teal text-navy font-semibold":"bg-surface shadow-sm"}`}><p className="whitespace-pre-wrap break-words">{x.body}</p><span className="text-[10px] opacity-60">{new Date(x.created_at).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}</span></div>)})}<div ref={end}/></div>
{err&&<p className="text-red-400 text-xs">{err}</p>}
<form onSubmit={send} className="flex gap-2 pt-2"><input value={t} onChange={e=>setT(e.target.value)} placeholder="Message" className="flex-1 rounded-xl border p-3 bg-surface"/><button className="bg-teal text-navy font-bold rounded-xl px-4">Send</button></form></div>)}
