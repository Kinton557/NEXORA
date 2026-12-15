"use client";
import {useEffect,useState} from "react";import {useParams} from "next/navigation";import {supabase,configured} from "@/lib/supabase";import Logo from "@/components/Logo";
export default function Cert(){const {code}=useParams<{code:string}>();const [c,setC]=useState<any>(undefined);
useEffect(()=>{if(!configured){setC(null);return}supabase().rpc("verify_certificate",{p_code:code}).then(({data})=>setC(data?.[0]||null))},[code]);
if(c===undefined)return <p className="p-4 text-slate">Checking…</p>;if(!c)return <p className="p-4">No certificate found for this code.</p>;
return(<div className="m-4 bg-surface rounded-2xl shadow p-8 text-center space-y-3 border-4 border-teal"><div className="flex justify-center"><Logo size={48}/></div><p className="text-xs tracking-widest text-slate">CERTIFICATE OF COMPLETION</p>
<p>This certifies that</p><h1 className="text-3xl font-bold">{c.holder||"NEXORA learner"}</h1><p>completed the course</p><h2 className="text-xl font-semibold">{c.course}</h2>
<p className="text-sm text-slate">Issued {new Date(c.issued_at).toLocaleDateString()} · Code {code}</p><p className="text-[10px] text-slate">Issued by NEXORA for completing all lessons on the platform. It is not an accredited qualification.</p>
<button onClick={()=>window.print()} className="border rounded-xl px-4 py-2 text-sm print:hidden">Print / save as PDF</button></div>)}
