"use client";
import {useEffect,useState} from "react";import {useParams,useRouter} from "next/navigation";import Link from "next/link";
import {supabase,configured} from "@/lib/supabase";import {DEMO,Listing,money,priceNote} from "@/lib/data";import {DIVS} from "@/lib/divisions";import {useUser} from "@/lib/useUser";
import RequestPanel from "@/components/RequestPanel";import Reviews from "@/components/Reviews";import Cover from "@/components/Cover";import Icon from "@/components/Icon";
export default function Detail(){const {id}=useParams<{id:string}>();const r=useRouter();const {user}=useUser();
const [l,setL]=useState<Listing|null|undefined>(undefined);const [saved,setSaved]=useState(false);const [fees,setFees]=useState<any>(null);const [msg,setMsg]=useState("");const [idx,setIdx]=useState(0);const [owner,setOwner]=useState<any>(null);
useEffect(()=>{if(id.startsWith("demo-")||!configured){setL(DEMO.find(x=>x.id===id)||null);return}
supabase().from("listings").select("*").eq("id",id).single().then(({data})=>setL((data as Listing)||null))},[id]);
useEffect(()=>{if(l&&!l.id.startsWith("demo-"))supabase().from("profiles").select("full_name,kyc_status").eq("id",l.owner_id).maybeSingle().then(({data})=>setOwner(data))},[l]);
useEffect(()=>{if(user&&!id.startsWith("demo-"))supabase().from("saved_items").select("listing_id").eq("listing_id",id).eq("user_id",user.id).then(({data})=>setSaved(!!data?.length))},[user,id]);
useEffect(()=>{if(user&&l&&user.id===l.owner_id&&!id.startsWith("demo-"))supabase().rpc("public_fees").then(({data})=>setFees(data?.[0]||null))},[user,l]);
if(l===undefined)return <div className="p-4"><div className="h-64 rounded-3xl bg-surface animate-pulse"/></div>;if(!l)return <p className="p-8 text-center text-slate">Listing not found.</p>;
const demo=l.id.startsWith("demo-"),mine=!!user&&user.id===l.owner_id,D=DIVS[l.division];
async function save(){if(!user){r.push("/signin");return}const s=supabase();
const {error}=saved?await s.from("saved_items").delete().eq("listing_id",l!.id).eq("user_id",user.id):await s.from("saved_items").insert({listing_id:l!.id,user_id:user.id});
if(error)setMsg(error.message);else setSaved(!saved)}
async function contact(){if(!user){r.push("/signin");return}const {data,error}=await supabase().rpc("start_conversation",{p_listing:l!.id});if(error)setMsg(error.message);else r.push(`/inbox/${data}`)}
async function report(){const why=prompt("Why are you reporting this listing?");if(!why||why.trim().length<3)return;const {error}=await supabase().from("reports").insert({listing_id:l!.id,reporter_id:user!.id,reason:why.trim().slice(0,1000)});setMsg(error?error.message:"Report sent. Thank you.")}
async function feature(){setMsg("");const x=await fetch("/api/payments/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({purpose:"featured_listing",listing_id:l!.id})});const j=await x.json();if(j.url)location.href=j.url;else setMsg(j.error||"Something went wrong.")}
async function del(){if(!confirm("Delete this listing?"))return;const {error}=await supabase().from("listings").delete().eq("id",l!.id);if(error)setMsg(error.message);else r.push("/my")}
const details=Object.entries(l.details||{}).filter(([,v])=>v!==""&&v!=null);
return(<div className="p-4 md:p-0 md:pt-6 pb-32 md:pb-4"><button onClick={()=>r.back()} className="mb-3 flex items-center gap-2 text-slate text-sm"><Icon name="back" size={18}/>Back</button>
<div className="md:grid md:grid-cols-[1.1fr_1fr] md:gap-8 space-y-5 md:space-y-0">
<div className="space-y-3">{l.images.length?<><img src={l.images[idx]} alt="" className="w-full aspect-[4/3] object-cover rounded-3xl"/>{l.images.length>1&&<div className="flex gap-2 overflow-x-auto no-scrollbar">{l.images.map((u,i)=><button key={u} onClick={()=>setIdx(i)} className={`shrink-0 rounded-xl overflow-hidden border-2 ${i===idx?"border-teal":"border-transparent"}`}><img src={u} alt="" className="w-20 h-16 object-cover"/></button>)}</div>}</>:<Cover division={l.division} className="aspect-[4/3] rounded-3xl"/>}</div>
<div className="space-y-4">
<div><span className="text-xs uppercase tracking-widest text-teal font-semibold">{D?.label} · {l.category}</span><h1 className="text-3xl font-extrabold leading-tight mt-1">{l.title}</h1>
<p className="text-slate flex items-center gap-1 mt-1"><Icon name="pin" size={15}/>{l.location||"Zimbabwe"}</p></div>
<p className="text-3xl font-extrabold">{money(l.price)} <span className="text-base font-normal text-slate">{priceNote(l)}</span></p>
{details.length>0&&<div className="flex gap-2 flex-wrap">{details.map(([k,v])=><span key={k} className="rounded-full bg-surface border px-3 py-1 text-sm"><span className="text-slate capitalize">{k}</span> <b>{String(v)}</b></span>)}</div>}
<p className="whitespace-pre-wrap leading-relaxed text-ink/90">{l.description}</p>
{l.contact&&<p className="text-sm">Contact: {l.contact}</p>}
{!demo&&<div className="flex items-center gap-3 bg-surface border rounded-2xl p-3"><span className="w-10 h-10 rounded-full bg-gradient-to-br from-teal to-violet-500 grid place-items-center font-bold text-navy">{(owner?.full_name||"N")[0]}</span><div><p className="font-semibold text-sm">{owner?.full_name||"NEXORA user"}</p>{owner?.kyc_status==="verified"?<p className="text-xs text-teal flex items-center gap-1"><Icon name="shield" size={13}/>Identity verified by NEXORA review</p>:<p className="text-xs text-slate">Not verified</p>}</div></div>}
{demo&&<p className="text-xs bg-teal/15 rounded-xl p-3">Demo listing. Connect Supabase to message, save or book.</p>}
{msg&&<p className="text-sm text-amber-300">{msg}</p>}
{!demo&&<RequestPanel l={l}/>}
{mine&&!demo&&(fees?.featured>0?<button onClick={feature} className="w-full border border-teal rounded-xl p-3 text-teal">Feature this listing for 30 days (USD {fees.featured})</button>:<p className="text-xs text-slate">Featured placement is not available yet.</p>)}
{mine&&l.division==="learn"&&<Link href={`/course/${l.id}/lessons`} className="block text-center bg-teal text-navy font-bold rounded-xl p-3">Manage lessons</Link>}
{mine&&<div className="flex gap-2"><Link href={`/edit/${l.id}`} className="flex-1 text-center border rounded-xl p-3">Edit</Link><button onClick={del} className="flex-1 border border-red-400 text-red-400 rounded-xl p-3">Delete</button></div>}
{!demo&&<Reviews id={l.id} ownerId={l.owner_id}/>}
{!demo&&user&&!mine&&<button onClick={report} className="text-xs text-slate underline">Report this listing</button>}
<p className="text-xs text-slate">Payments and booking confirmations are only valid when shown in your NEXORA Payments page. Meet and verify in person before paying anyone directly.</p></div></div>
{!demo&&!mine&&<div className="fixed md:hidden bottom-[4.5rem] inset-x-0 z-40 bg-canvas/90 backdrop-blur border-t p-3 flex gap-2"><button onClick={contact} className="flex-1 bg-teal text-navy font-bold rounded-2xl p-3">{D?.cta||"Contact"}</button><button onClick={save} aria-label="Save" className={`w-14 rounded-2xl border grid place-items-center ${saved?"bg-teal/20 text-teal":""}`}><Icon name="heart" size={22}/></button></div>}
{!demo&&!mine&&<div className="hidden md:flex gap-2 mt-4 max-w-md"><button onClick={contact} className="flex-1 bg-teal text-navy font-bold rounded-2xl p-3">{D?.cta||"Contact"}</button><button onClick={save} className={`px-5 rounded-2xl border ${saved?"bg-teal/20 text-teal":""}`}>{saved?"Saved ✓":"Save"}</button></div>}</div>)}
