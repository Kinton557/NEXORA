"use client";
import {useEffect,useState} from "react";import Link from "next/link";import {supabase,configured} from "@/lib/supabase";import {useUser} from "@/lib/useUser";
export default function Biz(){const {user,ready}=useUser();const [f,setF]=useState({name:"",description:"",website:"",location:""});const [msg,setM]=useState("");
useEffect(()=>{if(user)supabase().from("business_profiles").select("*").eq("user_id",user.id).maybeSingle().then(({data})=>{if(data)setF({name:data.name,description:data.description||"",website:data.website||"",location:data.location||""})})},[user]);
async function save(e:React.FormEvent){e.preventDefault();if(f.website&&!/^https:\/\//.test(f.website)){setM("Website must start with https://");return}
const {error}=await supabase().from("business_profiles").upsert({user_id:user!.id,name:f.name.trim(),description:f.description.trim()||null,website:f.website.trim()||null,location:f.location.trim()||null});setM(error?error.message:"Business profile saved.")}
if(!ready)return <p className="p-4 text-slate">Loading…</p>;if(!configured||!user)return <p className="p-4">Please <Link className="text-teal underline" href="/signin">sign in</Link>.</p>;
if(!user.roles.includes("business"))return <p className="p-4">Activate the "Business" role on your <Link className="text-teal underline" href="/profile">profile</Link> first.</p>;
const i="w-full rounded-xl border p-3 bg-surface";
return(<form onSubmit={save} className="p-4 space-y-3"><h1 className="text-2xl font-bold">Business profile</h1>
<input required minLength={2} maxLength={100} className={i} placeholder="Business name" value={f.name} onChange={e=>setF({...f,name:e.target.value})}/>
<textarea rows={4} maxLength={2000} className={i} placeholder="What does your business do?" value={f.description} onChange={e=>setF({...f,description:e.target.value})}/>
<input className={i} placeholder="Website (https://…)" value={f.website} onChange={e=>setF({...f,website:e.target.value})}/><input maxLength={80} className={i} placeholder="Location" value={f.location} onChange={e=>setF({...f,location:e.target.value})}/>
{msg&&<p role="status" className="text-sm text-slate">{msg}</p>}<button className="w-full bg-teal text-navy font-semibold rounded-xl p-3">Save</button><p className="text-xs text-slate">Business verification is not automated. Verified badges come from admin review.</p></form>)}
