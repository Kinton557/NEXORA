import Link from "next/link";import {Listing,money,priceNote} from "@/lib/data";import {DIVS} from "@/lib/divisions";import Cover from "./Cover";import Icon from "./Icon";
function chips(l:Listing){const d=l.details||{};const o:string[]=[];
if(l.division==="property"){if(d.mode)o.push("For "+d.mode);if(d.bedrooms)o.push(d.bedrooms+" bd");if(d.bathrooms)o.push(d.bathrooms+" ba");if(d.size)o.push(d.size+" m²")}
else if(l.division==="careers"){if(d.type)o.push(d.type);if(d.company)o.push(d.company)}
else if(l.division==="learn"){if(d.level)o.push(d.level);if(d.duration)o.push(d.duration)}
else if(l.division==="market"){if(d.condition)o.push(d.condition)}
else if(l.division==="services"){if(d.experience)o.push(d.experience+" yrs")}
else if(l.division==="rentals"){if(d.unit)o.push("per "+String(d.unit).toLowerCase())}
return o.slice(0,3)}
export default function ListingCard({l,variant="grid"}:{l:Listing;variant?:"tile"|"grid"|"row"}){
const D=DIVS[l.division];const feat=l.featured&&(!l.featured_until||new Date(l.featured_until)>new Date());const c=chips(l);
if(variant==="row")return(<Link href={`/listing/${l.id}`} className="flex gap-3 bg-surface border rounded-2xl p-3 hover:border-teal/60 transition">
<div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">{l.images[0]?<img src={l.images[0]} alt="" loading="lazy" className="w-full h-full object-cover"/>:<Cover division={l.division} className="w-full h-full"/>}</div>
<div className="min-w-0"><span className="text-[10px] uppercase tracking-wide text-teal font-semibold">{D?.label}{feat&&" · ★ Featured"}</span><p className="font-semibold truncate">{l.title}</p><p className="text-sm text-slate truncate">{l.location||"—"}</p><p className="text-sm font-bold">{money(l.price)} <span className="font-normal text-slate">{priceNote(l)}</span></p></div></Link>);
return(<Link href={`/listing/${l.id}`} className={`group block bg-surface border rounded-3xl overflow-hidden hover:border-teal/60 transition ${variant==="tile"?"w-64 shrink-0 snap-start":""}`}>
<div className="relative h-36">{l.images[0]?<img src={l.images[0]} alt="" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-500"/>:<Cover division={l.division} className="h-full"/>}
<span className="absolute left-3 top-3 text-[10px] font-semibold bg-black/40 backdrop-blur rounded-full px-2 py-1">{D?.label}{feat&&" · ★"}</span>
<span className="absolute left-3 bottom-3 bg-canvas/80 backdrop-blur rounded-full px-3 py-1 text-sm font-bold">{money(l.price)}<span className="font-normal text-slate text-xs"> {priceNote(l)}</span></span></div>
<div className="p-4 space-y-2"><p className="font-semibold leading-snug line-clamp-2">{l.title}</p>
<p className="text-sm text-slate flex items-center gap-1"><Icon name="pin" size={14}/>{l.location||"Zimbabwe"}</p>
{c.length>0&&<div className="flex gap-1.5 flex-wrap">{c.map(x=><span key={x} className="text-[11px] rounded-full bg-surface2 px-2 py-0.5">{x}</span>)}</div>}</div></Link>)}
