"use client";
import {useEffect,useState} from "react";import Link from "next/link";import {supabase,configured} from "@/lib/supabase";import {useUser} from "@/lib/useUser";import {L,badge} from "@/lib/status";
export default function Activity(){const {user,ready}=useUser();const [rows,setRows]=useState<any[]|null>(null);const [msg,setMsg]=useState("");
async function load(){const s=supabase(),u=user!.id;const [a,e,b]=await Promise.all([
s.from("applications").select("id,status,created_at,listings(id,title)").eq("applicant_id",u),
s.from("enrolments").select("id,status,created_at,listings(id,title)").eq("user_id",u),
s.from("bookings").select("id,status,created_at,start_date,listings(id,title)").eq("requester_id",u)]);
setRows([...(a.data||[]).map((x:any)=>({...x,kind:"application",label:"Application"})),...(e.data||[]).map((x:any)=>({...x,kind:"enrolment",label:"Course"})),...(b.data||[]).map((x:any)=>({...x,kind:"booking",label:"Booking"}))].sort((x,y)=>y.created_at.localeCompare(x.created_at)))}
useEffect(()=>{if(user)load()},[user]);
async function cancel(r:any){const {error}=await supabase().rpc("set_request_status",{p_kind:r.kind,p_id:r.id,p_status:"cancelled"});if(error)setMsg(error.message);else load()}
if(!ready)return <p className="p-4 text-slate">Loading…</p>;if(!configured||!user)return <p className="p-4">Please <Link className="text-teal underline" href="/signin">sign in</Link>.</p>;
return(<div className="p-4 space-y-2"><h1 className="text-2xl font-bold">My activity</h1>{msg&&<p className="text-red-400 text-sm">{msg}</p>}
{!rows?<p className="text-slate">Loading…</p>:rows.length===0?<p className="text-slate text-center py-8">No applications, courses or bookings yet.</p>:rows.map(r=>
<div key={r.kind+r.id} className="bg-surface rounded-2xl shadow-sm p-3 flex justify-between gap-2"><div><span className="text-[10px] uppercase text-teal font-semibold">{r.label}</span>
<Link href={r.kind==="enrolment"?`/course/${r.listings?.id}`:`/listing/${r.listings?.id}`} className="block font-semibold">{r.listings?.title}</Link>{r.start_date&&<span className="text-xs text-slate">{r.start_date}</span>}</div>
<div className="text-right"><span className={badge(r.status)}>{L[r.status]}</span>{["pending","confirmed","active"].includes(r.status)&&r.kind!=="application"&&<button onClick={()=>cancel(r)} className="block text-xs text-slate underline mt-2">Cancel</button>}</div></div>)}</div>)}
