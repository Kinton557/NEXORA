"use client";
import {useEffect,useState} from "react";import {useParams} from "next/navigation";import Link from "next/link";import {supabase} from "@/lib/supabase";
export default function Manage(){const {id}=useParams<{id:string}>();const [ls,setLs]=useState<any[]|null>(null);const [t,setT]=useState("");const [v,setV]=useState("");const [c,setC]=useState("");const [msg,setM]=useState("");
async function load(){setLs((await supabase().from("lessons").select("*").eq("course_id",id).order("position")).data||[])}
useEffect(()=>{load()},[id]);
async function add(e:React.FormEvent){e.preventDefault();setM("");if(v&&!/^https:\/\//.test(v)){setM("Video link must start with https://");return}
const pos=ls&&ls.length?Math.max(...ls.map(x=>x.position))+1:0;const {error}=await supabase().from("lessons").insert({course_id:id,position:pos,title:t.trim(),video_url:v.trim()||null,content:c.trim()||null});
if(error)setM(error.message);else{setT("");setV("");setC("");load()}}
async function del(x:any){if(!confirm("Delete this lesson?"))return;const {error}=await supabase().from("lessons").delete().eq("id",x.id);if(error)setM(error.message);else load()}
async function move(i:number,d:number){const a=ls![i],b=ls![i+d];if(!b)return;const s=supabase();await s.from("lessons").update({position:b.position}).eq("id",a.id);await s.from("lessons").update({position:a.position}).eq("id",b.id);load()}
return(<div className="p-4 space-y-3"><h1 className="text-xl font-bold">Manage lessons</h1><Link href={`/course/${id}`} className="text-teal text-sm">Open course</Link>{msg&&<p className="text-red-400 text-sm">{msg}</p>}
{!ls?<p className="text-slate">Loading…</p>:ls.length===0?<p className="text-slate">No lessons yet.</p>:ls.map((x,i)=><div key={x.id} className="bg-surface rounded-xl p-3 flex justify-between items-center text-sm"><span>{i+1}. {x.title}</span><span className="space-x-2"><button onClick={()=>move(i,-1)} aria-label="Move up">↑</button><button onClick={()=>move(i,1)} aria-label="Move down">↓</button><button onClick={()=>del(x)} className="text-red-400">Delete</button></span></div>)}
<form onSubmit={add} className="bg-surface rounded-2xl shadow-sm p-3 space-y-2"><b>Add a lesson</b><input required minLength={2} maxLength={120} value={t} onChange={e=>setT(e.target.value)} placeholder="Lesson title" className="w-full rounded-lg border p-2"/>
<input value={v} onChange={e=>setV(e.target.value)} placeholder="Video link (YouTube, Vimeo or direct .mp4, https only)" className="w-full rounded-lg border p-2"/>
<textarea maxLength={5000} rows={4} value={c} onChange={e=>setC(e.target.value)} placeholder="Lesson notes" className="w-full rounded-lg border p-2"/><button className="w-full bg-teal text-navy font-semibold rounded-xl p-3">Add lesson</button></form></div>)}
