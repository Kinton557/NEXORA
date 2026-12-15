"use client";
import {useEffect,useState} from "react";import Link from "next/link";import {supabase,configured} from "@/lib/supabase";import {useUser} from "@/lib/useUser";
type Item={a:string;b:string;c:string;d:string};const blank=():Item=>({a:"",b:"",c:"",d:""});
export default function CV(){const {user,ready}=useUser();const [cv,setCv]=useState<any>({name:"",email:"",phone:"",location:"",summary:"",skills:"",exp:[blank()],edu:[blank()]});const [view,setView]=useState(false);const [msg,setM]=useState("");
useEffect(()=>{if(!user)return;supabase().from("cv_profiles").select("data").eq("user_id",user.id).maybeSingle().then(({data})=>{if(data?.data&&Object.keys(data.data).length)setCv({...cv,...data.data})})},[user]);
async function save(){const {error}=await supabase().from("cv_profiles").upsert({user_id:user!.id,data:cv,updated_at:new Date().toISOString()});setM(error?error.message:"CV saved.")}
const set=(k:string,v:any)=>setCv({...cv,[k]:v});const setI=(k:"exp"|"edu",i:number,f:keyof Item,v:string)=>set(k,cv[k].map((x:Item,j:number)=>j===i?{...x,[f]:v}:x));
if(!ready)return <p className="p-4 text-slate">Loading…</p>;if(!configured||!user)return <p className="p-4">Please <Link className="text-teal underline" href="/signin">sign in</Link> to build your CV.</p>;
const inp="w-full rounded-lg border p-2 bg-surface";
if(view)return(<div className="p-4"><div className="print:hidden flex gap-2 mb-3"><button onClick={()=>setView(false)} className="border rounded-xl px-4 py-2">Edit</button><button onClick={()=>window.print()} className="bg-teal text-navy font-semibold rounded-xl px-4 py-2">Print / save as PDF</button></div>
<div className="bg-surface p-6 space-y-3 text-sm"><h1 className="text-2xl font-bold">{cv.name}</h1><p className="text-slate">{[cv.email,cv.phone,cv.location].filter(Boolean).join(" · ")}</p>
{cv.summary&&<section><h2 className="font-bold border-b">Profile</h2><p className="whitespace-pre-wrap">{cv.summary}</p></section>}
{cv.skills&&<section><h2 className="font-bold border-b">Skills</h2><p>{cv.skills}</p></section>}
{cv.exp.some((x:Item)=>x.a)&&<section><h2 className="font-bold border-b">Experience</h2>{cv.exp.filter((x:Item)=>x.a).map((x:Item,i:number)=><div key={i} className="mt-2"><b>{x.a}</b>{x.b&&`, ${x.b}`} <span className="text-slate">{x.c}</span><p className="whitespace-pre-wrap">{x.d}</p></div>)}</section>}
{cv.edu.some((x:Item)=>x.a)&&<section><h2 className="font-bold border-b">Education</h2>{cv.edu.filter((x:Item)=>x.a).map((x:Item,i:number)=><div key={i} className="mt-2"><b>{x.a}</b>{x.b&&`, ${x.b}`} <span className="text-slate">{x.c}</span></div>)}</section>}</div></div>);
return(<div className="p-4 space-y-3"><h1 className="text-2xl font-bold">CV builder</h1>
<input className={inp} placeholder="Full name" maxLength={80} value={cv.name} onChange={e=>set("name",e.target.value)}/><input className={inp} placeholder="Email" maxLength={80} value={cv.email} onChange={e=>set("email",e.target.value)}/>
<input className={inp} placeholder="Phone" maxLength={30} value={cv.phone} onChange={e=>set("phone",e.target.value)}/><input className={inp} placeholder="Location" maxLength={80} value={cv.location} onChange={e=>set("location",e.target.value)}/>
<textarea className={inp} rows={3} maxLength={1000} placeholder="Short profile" value={cv.summary} onChange={e=>set("summary",e.target.value)}/><input className={inp} placeholder="Skills, separated by commas" maxLength={300} value={cv.skills} onChange={e=>set("skills",e.target.value)}/>
{(["exp","edu"] as const).map(k=><section key={k} className="space-y-2"><h2 className="font-semibold">{k==="exp"?"Experience":"Education"}</h2>
{cv[k].map((x:Item,i:number)=><div key={i} className="bg-surface rounded-xl p-3 space-y-2"><input className={inp} placeholder={k==="exp"?"Job title":"Qualification"} maxLength={100} value={x.a} onChange={e=>setI(k,i,"a",e.target.value)}/><input className={inp} placeholder={k==="exp"?"Company":"School"} maxLength={100} value={x.b} onChange={e=>setI(k,i,"b",e.target.value)}/>
<input className={inp} placeholder="Years (e.g. 2022 to 2024)" maxLength={40} value={x.c} onChange={e=>setI(k,i,"c",e.target.value)}/>{k==="exp"&&<textarea className={inp} rows={2} maxLength={600} placeholder="What you did" value={x.d} onChange={e=>setI(k,i,"d",e.target.value)}/>}
<button onClick={()=>set(k,cv[k].filter((_:any,j:number)=>j!==i))} className="text-xs text-red-400">Remove</button></div>)}
{cv[k].length<8&&<button onClick={()=>set(k,[...cv[k],blank()])} className="text-teal text-sm">+ Add</button>}</section>)}
{msg&&<p role="status" className="text-sm text-slate">{msg}</p>}<div className="flex gap-2"><button onClick={save} className="flex-1 bg-teal text-navy font-semibold rounded-xl p-3">Save</button><button onClick={()=>setView(true)} className="flex-1 border rounded-xl p-3">Preview</button></div></div>)}
