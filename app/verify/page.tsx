"use client";
import {useEffect,useState} from "react";import {supabase,configured} from "@/lib/supabase";
const S:Record<string,string>={not_started:"Not started",pending_review:"Pending review",verified:"Verified",rejected:"Rejected"};
export default function Verify(){const [st,setSt]=useState("not_started");const [uid,setUid]=useState("");const [msg,setM]=useState("");const [fee,setFee]=useState(0);const [paid,setPaid]=useState(false);
async function load(){if(!configured)return;const s=supabase();const {data:{user}}=await s.auth.getUser();if(!user)return;setUid(user.id);
const p=await s.from("profiles").select("kyc_status").eq("id",user.id).single();if(p.data)setSt(p.data.kyc_status);
setFee(Number((await s.rpc("public_fees")).data?.[0]?.verification||0));
setPaid(!!(await s.from("payments").select("id").eq("user_id",user.id).eq("purpose","verification_fee").eq("status","paid").is("consumed_at",null).limit(1)).data?.length)}
useEffect(()=>{load()},[]);
async function pay(){setM("");const r=await fetch("/api/payments/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({purpose:"verification_fee"})});const j=await r.json();if(j.url)location.href=j.url;else setM(j.error||"Something went wrong.")}
async function submit(){const {error}=await supabase().from("verification_requests").insert({user_id:uid,kind:"identity",status:"pending"});
setM(error?error.message:"Request submitted for manual review by an administrator.");if(!error){setSt("pending_review");setPaid(false)}}
const need=fee>0&&!paid;
return(<div className="p-4 space-y-4"><h1 className="text-2xl font-bold">Verification</h1>
<div className="bg-surface rounded-2xl shadow p-4">Status: <b>{S[st]}</b></div>
<p className="text-sm text-slate">Automated ID and selfie checks need an external provider (Smile ID or Sumsub). Until one is connected, requests go to an administrator for manual review. Nothing is auto-verified.</p>
{uid&&st!=="verified"&&st!=="pending_review"&&(need?<button onClick={pay} className="w-full bg-teal text-navy font-bold rounded-xl p-3">Pay verification fee (USD {fee})</button>:<button onClick={submit} className="w-full bg-teal text-navy font-semibold rounded-xl p-3">{st==="rejected"?"Resubmit for review":"Request verification"}</button>)}
{fee>0&&<p className="text-xs text-slate">The fee covers the review. It is not refunded if the request is rejected.</p>}
{!uid&&<p className="text-sm">Sign in first.</p>}{msg&&<p role="status" className="text-sm text-slate">{msg}</p>}</div>)}
