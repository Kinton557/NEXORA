"use client";
import {useEffect,useState} from "react";import {supabase} from "@/lib/supabase";import {useUser} from "@/lib/useUser";
export default function Reviews({id,ownerId}:{id:string;ownerId:string}){
const {user}=useUser();const [rs,setRs]=useState<any[]>([]);const [rating,setRating]=useState(5);const [c,setC]=useState("");const [msg,setMsg]=useState("");
async function load(){const {data}=await supabase().from("reviews").select("*,profiles:author_id(full_name)").eq("listing_id",id).order("created_at",{ascending:false});setRs(data||[])}
useEffect(()=>{load()},[id]);
const avg=rs.length?(rs.reduce((a,r)=>a+r.rating,0)/rs.length).toFixed(1):null;const had=!!user&&rs.some(r=>r.author_id===user.id);
async function add(e:React.FormEvent){e.preventDefault();const {error}=await supabase().from("reviews").insert({listing_id:id,author_id:user!.id,rating,comment:c.slice(0,1000)});if(error)setMsg(error.message);else{setC("");setMsg("");load()}}
return(<section className="space-y-2"><h2 className="font-semibold">Reviews {avg&&<span className="text-sm text-slate">★ {avg} ({rs.length})</span>}</h2>
{rs.length===0&&<p className="text-sm text-slate">No reviews yet.</p>}
{rs.map(r=><div key={r.id} className="bg-surface rounded-xl p-3 text-sm"><b>{"★".repeat(r.rating)}</b> <span className="text-slate">{r.profiles?.full_name||"User"}</span><p>{r.comment}</p></div>)}
{user&&user.id!==ownerId&&!had&&<form onSubmit={add} className="space-y-2"><select value={rating} onChange={e=>setRating(Number(e.target.value))} className="rounded-lg border p-2">{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} ★</option>)}</select>
<textarea maxLength={1000} value={c} onChange={e=>setC(e.target.value)} placeholder="Share your experience" className="w-full rounded-lg border p-2"/>{msg&&<p className="text-red-400 text-xs">{msg}</p>}<button className="border rounded-xl px-4 py-2">Post review</button>
<p className="text-xs text-slate">Reviews are not verified purchases yet.</p></form>}</section>)}
