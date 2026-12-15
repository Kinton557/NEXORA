import {createServerClient} from "@supabase/ssr";import {createClient} from "@supabase/supabase-js";import {cookies} from "next/headers";
const url=()=>process.env.NEXT_PUBLIC_SUPABASE_URL||"",anon=()=>process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||"";
export function userClient(){const c=cookies();return createServerClient(url(),anon(),{cookies:{getAll:()=>c.getAll(),setAll(){}}})}
// Service-role client: server only. Never import this from a "use client" file.
export function adminClient(){return createClient(url(),process.env.SUPABASE_SERVICE_ROLE_KEY||"",{auth:{persistSession:false}})}
