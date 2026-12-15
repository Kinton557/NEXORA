"use client";
import Link from "next/link";import {usePathname} from "next/navigation";import {useUser} from "@/lib/useUser";
const T=[["/admin","Overview"],["/admin/users","Users"],["/admin/verifications","Verification"],["/admin/listings","Listings"],["/admin/reports","Reports"],["/admin/payments","Payments"],["/admin/config","Plans & settings"]];
export default function A({children}:{children:React.ReactNode}){const p=usePathname();const {user,ready}=useUser();
if(!ready)return <p className="p-4 text-slate">Loading…</p>;if(!user?.roles.includes("admin"))return <p className="p-8 text-center">Admins only.</p>;
return(<div><div className="flex gap-2 overflow-x-auto no-scrollbar p-3 md:mt-4 md:rounded-2xl bg-surface border-b md:border">{T.map(([h,l])=><Link key={h} href={h} className={`shrink-0 text-sm rounded-full px-4 py-1.5 ${p===h?"bg-teal text-navy font-semibold":"text-slate hover:text-ink"}`}>{l}</Link>)}</div>{children}</div>)}
