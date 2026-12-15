"use client";
import {useState} from "react";import {useRouter} from "next/navigation";
import {DIVS} from "@/lib/divisions";import {supabase,configured} from "@/lib/supabase";import {useUser} from "@/lib/useUser";import {Listing,money} from "@/lib/data";
const MAX=5*1024*1024,TYPES=["image/jpeg","image/png","image/webp"];
export default function ListingForm({division,initial}:{division:string;initial?:Listing}){
const D=DIVS[division];const r=useRouter();const {user,ready}=useUser();
const [f,setF]=useState({title:initial?.title||"",description:initial?.description||"",price:initial?.price?.toString()||"",location:initial?.location||"",category:initial?.category||D.categories[0],contact:initial?.contact||""});
const [det,setDet]=useState<Record<string,any>>(initial?.details||{});const [imgs,setImgs]=useState<string[]>(initial?.images||[]);
const [step,setStep]=useState<"edit"|"preview">("edit");const [msg,setMsg]=useState("");const [busy,setBusy]=useState(false);
const hasRole=!!user&&D.role.some(x=>user.roles.includes(x));
async function upload(files:FileList|null){if(!files||!user)return;setMsg("");
for(const file of Array.from(files).slice(0,6-imgs.length)){
if(!TYPES.includes(file.type)){setMsg("Only JPG, PNG or WebP images are allowed.");continue}
if(file.size>MAX){setMsg("Each image must be under 5 MB.");continue}
const ext=file.type.split("/")[1];const path=`${user.id}/${crypto.randomUUID()}.${ext}`;const s=supabase();
const {error}=await s.storage.from("listing-images").upload(path,file,{contentType:file.type});
if(error){setMsg(error.message);continue}setImgs(p=>[...p,s.storage.from("listing-images").getPublicUrl(path).data.publicUrl])}}
async function activate(){const {error}=await supabase().from("user_roles").insert({user_id:user!.id,role:D.role[0]});if(error)setMsg(error.message);else location.reload()}
function validate(){if(f.title.trim().length<3)return "Title must be at least 3 characters.";if((f.description||"").length<10)return "Add a description (10+ characters).";
if(f.price&&(isNaN(Number(f.price))||Number(f.price)<0))return "Price must be a positive number.";return ""}
async function publish(){const v=validate();if(v){setMsg(v);setStep("edit");return}setBusy(true);
const row={title:f.title.trim(),description:f.description.trim(),price:f.price?Number(f.price):null,location:f.location.trim()||null,category:f.category,contact:f.contact.trim()||null,images:imgs,details:det};
const q=initial?supabase().from("listings").update(row).eq("id",initial.id).select("id").single():supabase().from("listings").insert({...row,owner_id:user!.id,division,status:"published"}).select("id").single();
const {data,error}=await q;setBusy(false);if(error)setMsg(error.message);else r.push(`/listing/${data.id}`)}
if(!ready)return <p className="p-4 text-slate">Loading…</p>;
if(!configured)return <p className="p-4 text-slate">Connect Supabase (see .env.example) to publish listings.</p>;
if(!user)return <p className="p-4">Please <a className="text-teal underline" href="/signin">sign in</a> to post.</p>;
if(!hasRole)return <div className="p-4 space-y-3"><h1 className="text-xl font-bold">Post a {D.noun.toLowerCase()}</h1><p className="text-slate text-sm">This needs the "{D.role[0].replace("_"," ")}" role on your account.</p>{msg&&<p className="text-red-400 text-sm">{msg}</p>}<button onClick={activate} className="bg-teal text-navy font-semibold rounded-xl px-5 py-3">Activate role</button></div>;
const inp="w-full rounded-xl border p-3 bg-surface";
if(step==="preview")return(<div className="p-4 space-y-3"><h1 className="text-xl font-bold">Preview</h1>
<div className="bg-surface rounded-2xl shadow p-4 space-y-2">{imgs[0]&&<img src={imgs[0]} alt="" className="rounded-xl w-full h-48 object-cover"/>}
<b className="text-lg">{f.title}</b><p className="font-bold">{money(f.price?Number(f.price):null)} · {f.location}</p><p className="text-sm whitespace-pre-wrap">{f.description}</p>
{Object.entries(det).map(([k,v])=><p key={k} className="text-sm text-slate">{k}: {String(v)}</p>)}</div>
{msg&&<p className="text-red-400 text-sm">{msg}</p>}
<div className="flex gap-2"><button onClick={()=>setStep("edit")} className="flex-1 border rounded-xl p-3">Back</button><button disabled={busy} onClick={publish} className="flex-1 bg-teal text-navy font-semibold rounded-xl p-3 disabled:opacity-50">{busy?"Saving…":initial?"Save changes":"Publish"}</button></div></div>);
return(<form onSubmit={e=>{e.preventDefault();const v=validate();if(v)setMsg(v);else{setMsg("");setStep("preview")}}} className="p-4 space-y-3">
<h1 className="text-xl font-bold">{initial?"Edit":"Post a"} {D.noun.toLowerCase()}</h1>
<input required maxLength={120} className={inp} placeholder="Title" value={f.title} onChange={e=>setF({...f,title:e.target.value})}/>
<select className={inp} value={f.category} onChange={e=>setF({...f,category:e.target.value})}>{D.categories.map(c=><option key={c}>{c}</option>)}</select>
<textarea required maxLength={4000} rows={5} className={inp} placeholder="Description" value={f.description} onChange={e=>setF({...f,description:e.target.value})}/>
<input inputMode="decimal" className={inp} placeholder={D.priceLabel} value={f.price} onChange={e=>setF({...f,price:e.target.value})}/>
<input maxLength={80} className={inp} placeholder="Location (e.g. Harare)" value={f.location} onChange={e=>setF({...f,location:e.target.value})}/>
{D.fields.map(x=>x.t==="select"?<select key={x.k} className={inp} value={det[x.k]||""} onChange={e=>setDet({...det,[x.k]:e.target.value})}><option value="">{x.l}</option>{x.o!.map(o=><option key={o}>{o}</option>)}</select>
:<input key={x.k} type={x.t==="number"?"number":"text"} maxLength={120} className={inp} placeholder={x.l} value={det[x.k]??""} onChange={e=>setDet({...det,[x.k]:e.target.value})}/>)}
<input maxLength={120} className={inp} placeholder="Contact phone or email (optional)" value={f.contact} onChange={e=>setF({...f,contact:e.target.value})}/>
<div><input type="file" accept={TYPES.join(",")} multiple onChange={e=>upload(e.target.files)}/><p className="text-xs text-slate">Up to 6 images, JPG/PNG/WebP, 5 MB each.</p>
<div className="flex gap-2 mt-2 flex-wrap">{imgs.map(u=><div key={u} className="relative"><img src={u} alt="" className="w-16 h-16 rounded-lg object-cover"/><button type="button" aria-label="Remove image" onClick={()=>setImgs(imgs.filter(x=>x!==u))} className="absolute -top-1 -right-1 bg-teal text-navy font-semibold rounded-full w-5 h-5 text-xs">×</button></div>)}</div></div>
{msg&&<p className="text-red-400 text-sm">{msg}</p>}
<button className="w-full bg-teal text-navy font-semibold rounded-xl p-3 font-semibold">Preview</button></form>)}
