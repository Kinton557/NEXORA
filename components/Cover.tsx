import {DIVS} from "@/lib/divisions";import Icon from "./Icon";
export default function Cover({division,className="h-32"}:{division:string;className?:string}){const D=DIVS[division];
return(<div className={`relative overflow-hidden bg-gradient-to-br ${D?.accent||"from-slate-600 to-slate-800"} ${className}`}>
<div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-surface/10"/><div className="absolute -left-6 -bottom-10 w-28 h-28 rounded-full bg-black/10"/>
<Icon name={D?.icon||"grid"} size={56} className="absolute right-4 bottom-3 text-white/40"/></div>)}
