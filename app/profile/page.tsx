"use client";
import {useEffect,useState} from "react";import Link from "next/link";
import {supabase,configured,ROLES} from "@/lib/supabase";
export default function Profile(){
const [user,setU]=useState<any>(null);const [roles,setR]=useState<string[]>([]);const [kyc,setK]=useState("not_started");const [msg,setM]=useState("");const [ready,setReady]=useState(false);
async function load(){if(!configured){setReady(true);return}
const s=supabase();const {data:{user}}=await s.auth.getUser();setU(user);
if(user){const a=await s.from("user_roles").select("role").eq("user_id",user.id);setR((a.data||[]).map((x:any)=>x.role));
const p=await s.from("profiles").select("kyc_status").eq("id",user.id).single();if(p.data)setK(p.data.kyc_status)}setReady(true)}
useEffect(()=>{load()},[]);
async function toggle(role:string){const s=supabase();const on=roles.includes(role);
const q=on?s.from("user_roles").delete().eq("user_id",user.id).eq("role",role):s.from("user_roles").insert({user_id:user.id,role});
const {error}=await q;if(error)setM(error.message);else{setM("");setR(on?roles.filter(r=>r!==role):[...roles,role])}}
if(!ready)return <p className="p-4 text-slate">Loading…</p>;
if(!configured)return <p className="p-4 text-slate">Supabase not configured. Add keys to .env.local.</p>;
if(!user)return <div className="p-6 space-y-3"><h1 className="text-2xl font-bold">Profile</h1><p className="text-slate">Sign in to manage your account.</p><Link href="/signin" className="inline-block bg-teal text-navy font-semibold rounded-xl px-5 py-3">Sign in</Link></div>;
const label:Record<string,string>={not_started:"Not started",pending_review:"Pending review",verified:"Verified",rejected:"Rejected"};
return(<div className="p-4 space-y-5">
<div className="bg-surface border rounded-3xl p-5 flex items-center gap-4"><span className="w-16 h-16 rounded-full bg-gradient-to-br from-teal to-violet-500 grid place-items-center text-2xl font-bold text-navy">{(user.user_metadata?.full_name||user.email||"N")[0].toUpperCase()}</span><div><b className="text-lg">{user.user_metadata?.full_name||user.email}</b><p className="text-xs text-slate">{user.email}</p>
<Link href="/verify" className="mt-2 inline-block text-xs rounded-full bg-surface2 border px-3 py-1">Identity: {label[kyc]}</Link></div></div>
<section><h2 className="font-semibold mb-2">Your roles</h2>{msg&&<p className="text-sm text-red-400">{msg}</p>}
<div className="grid grid-cols-2 gap-2">{ROLES.map(([k,l])=><button key={k} onClick={()=>toggle(k)} aria-pressed={roles.includes(k)}
className={`rounded-xl p-3 text-sm border ${roles.includes(k)?"bg-teal/20 border-teal font-semibold":"bg-surface"}`}>{l}{roles.includes(k)?" ✓":""}</button>)}</div>
<p className="text-xs text-slate mt-2">Agent, employer and seller roles may need verification before you can publish.</p></section>
<div className="grid grid-cols-2 gap-2 text-sm"><Link href="/my" className="bg-surface rounded-xl border p-3">My listings</Link><Link href="/saved" className="bg-surface rounded-xl border p-3">Saved items</Link><Link href="/activity" className="bg-surface rounded-xl border p-3">My activity</Link>{roles.includes("business")&&<Link href="/business" className="bg-surface rounded-xl border p-3">Business profile</Link>}<Link href="/cv" className="bg-surface rounded-xl border p-3">CV builder</Link><Link href="/plans" className="bg-surface rounded-xl border p-3">Plans</Link><Link href="/payments" className="bg-surface rounded-xl border p-3">Payments</Link>{roles.includes("admin")&&<Link href="/admin" className="bg-teal text-navy font-semibold rounded-xl p-3">Admin</Link>}<Link href="/manage" className="bg-surface rounded-xl border p-3">Manage requests</Link></div>
<button onClick={async()=>{await supabase().auth.signOut();location.href="/"}} className="text-sm text-slate underline">Sign out</button></div>)}
