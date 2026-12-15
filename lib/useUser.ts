"use client";
import {useEffect,useState} from "react";import {supabase,configured} from "./supabase";
export function useUser(){const [u,setU]=useState<{id:string;roles:string[]}|null>(null);const [ready,setR]=useState(false);
useEffect(()=>{if(!configured){setR(true);return}const s=supabase();
s.auth.getUser().then(async({data:{user}})=>{if(user){const r=await s.from("user_roles").select("role").eq("user_id",user.id);setU({id:user.id,roles:(r.data||[]).map((x:any)=>x.role)})}setR(true)})},[]);
return{user:u,ready}}
