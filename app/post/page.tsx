import Link from "next/link";import {DIVS,KEYS} from "@/lib/divisions";
export default function Post(){return(<div className="p-4 space-y-4"><h1 className="text-2xl font-bold">What do you want to publish?</h1>
<div className="grid grid-cols-2 gap-3">{KEYS.map(k=><Link key={k} href={`/post/${k}`} className="bg-surface rounded-2xl shadow p-5"><b>{DIVS[k].noun}</b><span className="block text-xs text-slate">NEXORA {DIVS[k].label}</span></Link>)}</div></div>)}
