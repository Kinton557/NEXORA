"use client";
import {useState} from "react";import {useRouter} from "next/navigation";import Link from "next/link";
import {supabase,configured} from "@/lib/supabase";import Logo from "./Logo";
export default function AuthForm({mode}:{mode:"signin"|"signup"|"forgot"}){
const r=useRouter();const [email,setE]=useState("");const [pw,setP]=useState("");const [name,setN]=useState("");const [msg,setM]=useState("");const [busy,setB]=useState(false);
async function go(e:React.FormEvent){e.preventDefault();setM("");
if(!configured){setM("Supabase is not configured yet. Add keys to .env.local (see .env.example).");return}
if(mode==="signup"&&pw.length<8){setM("Password must be at least 8 characters.");return}
setB(true);const s=supabase();let err;
if(mode==="signin"){err=(await s.auth.signInWithPassword({email,password:pw})).error;if(!err){r.push("/");r.refresh()}}
else if(mode==="signup"){const x=await s.auth.signUp({email,password:pw,options:{data:{full_name:name}}});err=x.error;if(!err)setM("Account created. Check your email to confirm, then sign in.")}
else{err=(await s.auth.resetPasswordForEmail(email,{redirectTo:location.origin+"/signin"})).error;if(!err)setM("If that email exists, a reset link was sent.")}
if(err)setM(err.message);setB(false)}
const t={signin:"Welcome back",signup:"Create your account",forgot:"Reset password"}[mode];const sub={signin:"Sign in to continue to NEXORA.",signup:"One account for learning, work, property, rentals, services and market.",forgot:"We'll email you a reset link."}[mode];
const i="w-full rounded-2xl border bg-surface2 px-4 py-4";
return(<div className="min-h-screen grid md:grid-cols-2">
<div className="hidden md:flex relative overflow-hidden bg-gradient-to-br from-[#0E2A5C] via-canvas to-canvas items-center justify-center"><div className="absolute -left-20 -top-20 w-96 h-96 rounded-full bg-teal/25 blur-3xl"/><div className="relative text-center"><div className="flex justify-center mb-4"><Logo size={110} mark/></div><h2 className="text-5xl font-extrabold tracking-wide">NEXORA</h2><p className="text-slate mt-2 text-lg">Everything. Connected.</p></div></div>
<div className="flex items-center justify-center p-6"><div className="w-full max-w-sm space-y-6 rise"><Link href="/"><Logo size={44}/></Link>
<div><h1 className="text-3xl font-extrabold">{t}</h1><p className="text-slate mt-1">{sub}</p></div>
<form onSubmit={go} className="space-y-3">
{mode==="signup"&&<input required value={name} onChange={e=>setN(e.target.value)} placeholder="Full name" autoComplete="name" className={i}/>}
<input required type="email" value={email} onChange={e=>setE(e.target.value)} placeholder="Email" autoComplete="email" className={i}/>
{mode!=="forgot"&&<input required type="password" value={pw} onChange={e=>setP(e.target.value)} placeholder="Password" autoComplete={mode==="signin"?"current-password":"new-password"} className={i}/>}
<button disabled={busy} className="w-full rounded-2xl bg-teal text-navy font-bold p-4 disabled:opacity-50">{busy?"Please wait…":t}</button></form>
{msg&&<p role="status" className="text-sm bg-surface rounded-xl p-3 border">{msg}</p>}
<div className="text-sm text-slate flex gap-4">{mode!=="signin"&&<Link href="/signin" className="text-teal">Sign in</Link>}{mode!=="signup"&&<Link href="/signup" className="text-teal">Create account</Link>}{mode==="signin"&&<Link href="/forgot" className="text-teal">Forgot password?</Link>}<Link href="/" className="ml-auto">Skip</Link></div></div></div></div>)}
