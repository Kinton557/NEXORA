"use client";
import {useEffect,useState} from "react";import Link from "next/link";import {supabase,configured} from "@/lib/supabase";import {Listing} from "@/lib/data";import {useUser} from "@/lib/useUser";import ListingCard from "@/components/ListingCard";
export default function Page(){const {user,ready}=useUser();const [items,setI]=useState<Listing[]|null>(null);
useEffect(()=>{if(!user)return;Promise.resolve(supabase().from("listings").select("*").eq("owner_id",user.id).order("created_at",{ascending:false})).then((r:any)=>setI(r.data||[]))},[user]);
if(!ready)return <p className="p-4 text-slate">Loading…</p>;if(!configured||!user)return <p className="p-4">Please <Link className="text-teal underline" href="/signin">sign in</Link>.</p>;
return(<div className="p-4 space-y-3"><h1 className="text-2xl font-bold">My listings</h1>{!items?<p className="text-slate">Loading…</p>:items.length===0?<p className="text-slate py-8 text-center">Nothing here yet.</p>:items.map(l=><ListingCard key={l.id} l={l}/>)}</div>)}
