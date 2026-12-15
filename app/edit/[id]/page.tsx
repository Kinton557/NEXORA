"use client";
import {useEffect,useState} from "react";import {useParams} from "next/navigation";import {supabase} from "@/lib/supabase";import {Listing} from "@/lib/data";import ListingForm from "@/components/ListingForm";
export default function E(){const {id}=useParams<{id:string}>();const [l,setL]=useState<Listing|null>(null);const [err,setErr]=useState("");
useEffect(()=>{supabase().from("listings").select("*").eq("id",id).single().then(({data,error})=>{if(error||!data)setErr("Listing not found or not yours.");else setL(data as Listing)})},[id]);
if(err)return <p className="p-4">{err}</p>;if(!l)return <p className="p-4 text-slate">Loading…</p>;return <ListingForm division={l.division} initial={l}/>}
