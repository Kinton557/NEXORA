"use client";
import {useEffect,useState} from "react";import Link from "next/link";
import {supabase} from "@/lib/supabase";import {useUser} from "@/lib/useUser";import {Listing} from "@/lib/data";import {L,badge} from "@/lib/status";
export default function RequestPanel({l}:{l:Listing}){
const {user,ready}=useUser();const [mine,setMine]=useState<any>(null);const [msg,setMsg]=useState("");const [busy,setBusy]=useState(false);
const [note,setNote]=useState("");const [cv,setCv]=useState<File|null>(null);const [d1,setD1]=useState("");const [d2,setD2]=useState("");
const kind=l.division==="careers"?"applications":l.division==="learn"?"enrolments":["property","rentals","services"].includes(l.division)?"bookings":"";
const col=kind==="applications"?"applicant_id":kind==="enrolments"?"user_id":"requester_id";
async function load(){if(!user||!kind)return;const {data}=await supabase().from(kind).select("*").eq("listing_id",l.id).eq(col,user.id).order("created_at",{ascending:false}).limit(1);setMine(data?.[0]||null)}
useEffect(()=>{load()},[user]);
if(!kind||!ready)return null;
if(!user)return <Link href="/signin" className="block text-center border rounded-xl p-3 text-teal font-semibold">Sign in to {l.division==="careers"?"apply":l.division==="learn"?"enrol":"request a booking"}</Link>;
if(user.id===l.owner_id)return null;
const s=supabase();
async function submit(e:React.FormEvent){e.preventDefault();setMsg("");setBusy(true);let err;
if(kind==="applications"){let path:string|null=null;
 if(cv){if(cv.type!=="application/pdf"||cv.size>5*1024*1024){setMsg("CV must be a PDF under 5 MB.");setBusy(false);return}
  path=`${user!.id}/${crypto.randomUUID()}.pdf`;const u=await s.storage.from("cvs").upload(path,cv,{contentType:"application/pdf"});if(u.error){setMsg(u.error.message);setBusy(false);return}}
 err=(await s.from("applications").insert({listing_id:l.id,applicant_id:user!.id,cover_note:note.slice(0,2000),cv_path:path})).error}
else if(kind==="enrolments")err=(await s.from("enrolments").insert({listing_id:l.id,user_id:user!.id})).error;
else{if(!d1){setMsg("Choose a date.");setBusy(false);return}err=(await s.from("bookings").insert({listing_id:l.id,requester_id:user!.id,start_date:d1,end_date:d2||null,note:note.slice(0,1000)})).error}
setBusy(false);if(err)setMsg(err.message);else load()}
const rebook=kind==="bookings"&&mine&&["declined","cancelled"].includes(mine.status);
if(mine&&!rebook)return <div className="bg-surface rounded-2xl shadow-sm p-3 text-sm">Your request: <span className={badge(mine.status)}>{L[mine.status]}</span> <Link href="/activity" className="text-teal ml-2">View activity</Link>{kind==="enrolments"&&mine.status!=="cancelled"&&<Link href={`/course/${l.id}`} className="block mt-2 text-center bg-teal text-navy font-bold rounded-xl p-2">Open course</Link>}</div>;
if(kind==="enrolments"&&(l.price||0)>0)return(<div className="bg-surface rounded-2xl shadow-sm p-3 space-y-2"><b>Enrol in this course</b>{msg&&<p role="alert" className="text-sm bg-surface2 border rounded-xl p-2">{msg}</p>}
<button disabled={busy} onClick={async()=>{setMsg("");setBusy(true);const r=await fetch("/api/payments/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({purpose:"course",listing_id:l.id})});const j=await r.json();setBusy(false);if(j.url)location.href=j.url;else setMsg(j.error||"Something went wrong.")}} className="w-full bg-teal text-navy font-bold rounded-xl p-3 disabled:opacity-50">{busy?"Starting…":`Pay USD ${l.price} and enrol`}</button>
<p className="text-xs text-slate">You are enrolled automatically once the payment provider confirms payment. Check Payments for the status.</p></div>);
return(<form onSubmit={submit} className="bg-surface rounded-2xl shadow-sm p-3 space-y-2">
<b>{kind==="applications"?"Apply for this job":kind==="enrolments"?"Enrol for free":l.division==="property"?"Book a viewing":"Request a booking"}</b>
{kind==="bookings"&&<div className="grid grid-cols-2 gap-2"><label className="text-xs">{l.division==="property"?"Viewing date":"Start"}<input type="date" required min={new Date().toISOString().slice(0,10)} value={d1} onChange={e=>setD1(e.target.value)} className="w-full rounded-lg border p-2"/></label>
{l.division!=="property"&&<label className="text-xs">End (optional)<input type="date" min={d1} value={d2} onChange={e=>setD2(e.target.value)} className="w-full rounded-lg border p-2"/></label>}</div>}
{kind!=="enrolments"&&<textarea maxLength={2000} rows={3} value={note} onChange={e=>setNote(e.target.value)} placeholder={kind==="applications"?"Cover note":"Note to the owner (optional)"} className="w-full rounded-lg border p-2"/>}
{kind==="applications"&&<label className="text-xs block">CV (PDF, optional)<input type="file" accept="application/pdf" onChange={e=>setCv(e.target.files?.[0]||null)}/></label>}
{msg&&<p className="text-red-400 text-xs">{msg}</p>}
<button disabled={busy} className="w-full bg-teal text-navy font-bold rounded-xl p-3 disabled:opacity-50">{busy?"Sending…":kind==="applications"?"Submit application":kind==="enrolments"?"Enrol":"Send request"}</button>
{kind==="bookings"&&<p className="text-xs text-slate">This is a request only. No payment is taken and nothing is confirmed until the owner accepts.</p>}</form>)}
