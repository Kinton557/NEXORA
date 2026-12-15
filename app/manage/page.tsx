"use client";
import {useEffect,useState} from "react";import Link from "next/link";import {supabase,configured} from "@/lib/supabase";import {useUser} from "@/lib/useUser";import {L,badge} from "@/lib/status";
export default function Manage(){const {user,ready}=useUser();const [rows,setRows]=useState<any[]|null>(null);const [msg,setMsg]=useState("");
async function load(){const s=supabase(),u=user!.id;const [a,e,b]=await Promise.all([
s.from("applications").select("id,status,created_at,cover_note,cv_path,listings!inner(title,owner_id),profiles:applicant_id(full_name)").eq("listings.owner_id",u),
s.from("enrolments").select("id,status,created_at,listings!inner(title,owner_id),profiles:user_id(full_name)").eq("listings.owner_id",u),
s.from("bookings").select("id,status,created_at,start_date,end_date,note,listings!inner(title,owner_id),profiles:requester_id(full_name)").eq("listings.owner_id",u)]);
setRows([...(a.data||[]).map((x:any)=>({...x,kind:"application",label:"Application",opts:["reviewing","shortlisted","rejected","hired"]})),...(e.data||[]).map((x:any)=>({...x,kind:"enrolment",label:"Enrolment",opts:[]})),...(b.data||[]).map((x:any)=>({...x,kind:"booking",label:"Booking",opts:["confirmed","declined"]}))].sort((x,y)=>y.created_at.localeCompare(x.created_at)))}
useEffect(()=>{if(user)load()},[user]);
async function set(r:any,st:string){const {error}=await supabase().rpc("set_request_status",{p_kind:r.kind,p_id:r.id,p_status:st});if(error)setMsg(error.message);else load()}
async function cv(path:string){const {data,error}=await supabase().storage.from("cvs").createSignedUrl(path,300);if(error)setMsg(error.message);else window.open(data.signedUrl,"_blank","noopener")}
if(!ready)return <p className="p-4 text-slate">Loading…</p>;if(!configured||!user)return <p className="p-4">Please <Link className="text-teal underline" href="/signin">sign in</Link>.</p>;
return(<div className="p-4 space-y-2"><h1 className="text-2xl font-bold">Manage requests</h1><p className="text-sm text-slate">Applications, enrolments and bookings on your listings.</p>{msg&&<p className="text-red-400 text-sm">{msg}</p>}
{!rows?<p className="text-slate">Loading…</p>:rows.length===0?<p className="text-slate text-center py-8">No requests yet.</p>:rows.map(r=>
<div key={r.kind+r.id} className="bg-surface rounded-2xl shadow-sm p-3 space-y-1"><div className="flex justify-between"><span className="text-[10px] uppercase text-teal font-semibold">{r.label}</span><span className={badge(r.status)}>{L[r.status]}</span></div>
<b>{r.profiles?.full_name||"NEXORA user"}</b> <span className="text-sm text-slate">for {r.listings?.title}</span>
{r.start_date&&<p className="text-xs text-slate">{r.start_date}{r.end_date?` to ${r.end_date}`:""}</p>}{(r.cover_note||r.note)&&<p className="text-sm">{r.cover_note||r.note}</p>}
{r.cv_path&&<button onClick={()=>cv(r.cv_path)} className="text-xs text-teal underline">View CV</button>}
<div className="flex gap-2 flex-wrap pt-1">{r.opts.filter((o:string)=>o!==r.status).map((o:string)=><button key={o} onClick={()=>set(r,o)} className="text-xs border rounded-full px-3 py-1">{L[o]}</button>)}</div></div>)}</div>)}
