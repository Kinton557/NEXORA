"use client";
import {useEffect,useState} from "react";import {useParams,useRouter} from "next/navigation";import Link from "next/link";
import {supabase,configured} from "@/lib/supabase";import {useUser} from "@/lib/useUser";import VideoEmbed from "@/components/VideoEmbed";
export default function Course(){const {id}=useParams<{id:string}>();const r=useRouter();const {user,ready}=useUser();
const [c,setC]=useState<any>(null);const [ls,setLs]=useState<any[]|null>(null);const [done,setDone]=useState<string[]>([]);const [cur,setCur]=useState(0);const [msg,setM]=useState("");const [cert,setCert]=useState("");
async function load(){const s=supabase();setC((await s.from("listings").select("id,title,owner_id").eq("id",id).single()).data);
const l=(await s.from("lessons").select("*").eq("course_id",id).order("position")).data||[];setLs(l);
if(l.length)setDone(((await s.from("lesson_progress").select("lesson_id").eq("user_id",user!.id).in("lesson_id",l.map((x:any)=>x.id))).data||[]).map((x:any)=>x.lesson_id));
setCert((await s.from("certificates").select("code").eq("course_id",id).eq("user_id",user!.id).maybeSingle()).data?.code||"")}
useEffect(()=>{if(user)load()},[user,id]);
if(!ready)return <p className="p-4 text-slate">Loading…</p>;if(!configured||!user)return <p className="p-4">Please <Link className="text-teal underline" href="/signin">sign in</Link>.</p>;
if(!ls)return <p className="p-4 text-slate">Loading…</p>;
if(ls.length===0)return <div className="p-4 space-y-2"><h1 className="text-xl font-bold">{c?.title||"Course"}</h1><p className="text-slate">No lessons available. You may not be enrolled, or the instructor hasn't added lessons yet.</p>{c?.owner_id===user.id&&<Link href={`/course/${id}/lessons`} className="text-teal underline">Add lessons</Link>}</div>;
const L=ls[cur],pct=Math.round(done.length/ls.length*100);
async function toggle(){const s=supabase();const on=done.includes(L.id);const {error}=on?await s.from("lesson_progress").delete().eq("lesson_id",L.id).eq("user_id",user!.id):await s.from("lesson_progress").insert({lesson_id:L.id,user_id:user!.id});
if(error)setM(error.message);else{setM("");setDone(on?done.filter(x=>x!==L.id):[...done,L.id])}}
async function getCert(){const {data,error}=await supabase().rpc("issue_certificate",{p_course:id});if(error)setM(error.message);else r.push(`/certificate/${data}`)}
return(<div className="p-4 space-y-3"><h1 className="text-xl font-bold">{c?.title}</h1>
<div><div className="h-2 bg-surface rounded-full overflow-hidden border"><div className="h-full bg-teal" style={{width:pct+"%"}}/></div><p className="text-xs text-slate mt-1">{done.length} of {ls.length} lessons · {pct}%</p></div>
<VideoEmbed url={L.video_url}/><h2 className="font-semibold">{L.title}</h2>{L.content&&<p className="whitespace-pre-wrap text-sm">{L.content}</p>}
{msg&&<p className="text-red-400 text-sm">{msg}</p>}
<div className="flex gap-2"><button disabled={cur===0} onClick={()=>setCur(cur-1)} className="border rounded-xl px-4 py-2 disabled:opacity-40">Back</button>
<button onClick={toggle} className={`flex-1 rounded-xl p-2 font-semibold ${done.includes(L.id)?"bg-teal/30":"bg-teal text-navy font-semibold"}`}>{done.includes(L.id)?"Completed ✓ (undo)":"Mark complete"}</button>
<button disabled={cur===ls.length-1} onClick={()=>setCur(cur+1)} className="border rounded-xl px-4 py-2 disabled:opacity-40">Next</button></div>
<ol className="text-sm space-y-1">{ls.map((x,i)=><li key={x.id}><button onClick={()=>setCur(i)} className={`text-left w-full rounded-lg px-3 py-2 ${i===cur?"bg-surface shadow-sm font-semibold":""}`}>{done.includes(x.id)?"✓ ":""}{i+1}. {x.title}</button></li>)}</ol>
{cert?<Link href={`/certificate/${cert}`} className="block text-center bg-teal text-navy font-bold rounded-xl p-3">View certificate</Link>:pct===100&&<button onClick={getCert} className="w-full bg-teal text-navy font-bold rounded-xl p-3">Get certificate</button>}
{c?.owner_id===user.id&&<Link href={`/course/${id}/lessons`} className="block text-center text-teal text-sm">Manage lessons</Link>}</div>)}
