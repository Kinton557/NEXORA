import {NextResponse,type NextRequest} from "next/server";import {createServerClient} from "@supabase/ssr";
// First gate for /admin. The real protection is Postgres RLS + is_admin(); this just keeps non-admins out of the pages.
export async function middleware(req:NextRequest){
const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if(!url||!key)return NextResponse.redirect(new URL("/",req.url));
const res=NextResponse.next({request:req});
const s=createServerClient(url,key,{cookies:{getAll:()=>req.cookies.getAll(),setAll:c=>c.forEach(({name,value,options})=>res.cookies.set(name,value,options))}});
const {data:{user}}=await s.auth.getUser();if(!user)return NextResponse.redirect(new URL("/signin",req.url));
const {data}=await s.from("user_roles").select("role").eq("user_id",user.id).eq("role","admin");
return data&&data.length?res:NextResponse.redirect(new URL("/",req.url))}
export const config={matcher:["/admin/:path*"]};
