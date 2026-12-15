import {NextResponse} from "next/server";import {adminClient} from "@/lib/server";import {verify} from "@/lib/payments";import {randomBytes} from "crypto";
export async function POST(req:Request){
const e=[...new URLSearchParams(await req.text()).entries()] as [string,string][];const g=(k:string)=>e.find(([x])=>x.toLowerCase()===k)?.[1]||"";
if(!verify(e))return new NextResponse("Bad signature",{status:400});
const db=adminClient();const {data:p}=await db.from("payments").select("*").eq("id",g("reference")).single();
if(!p)return new NextResponse("Unknown payment",{status:404});
const st=g("status").toLowerCase();
if(st==="paid"){if(p.status==="paid")return new NextResponse("OK");
if(Number(g("amount"))!==Number(p.amount))return new NextResponse("Amount mismatch",{status:400});
await db.from("payments").update({status:"paid",paid_at:new Date().toISOString(),receipt_no:`NX-${new Date().getFullYear()}-${randomBytes(4).toString("hex").toUpperCase()}`,provider_ref:g("paynowreference")||p.provider_ref}).eq("id",p.id);
if(p.purpose==="featured_listing"&&p.listing_id){await db.from("listings").update({featured:true,featured_until:new Date(Date.now()+30*864e5).toISOString()}).eq("id",p.listing_id)}
if(p.purpose==="course"&&p.listing_id){const {data:e}=await db.from("enrolments").select("id").eq("listing_id",p.listing_id).eq("user_id",p.user_id).maybeSingle();
 if(e)await db.from("enrolments").update({status:"active"}).eq("id",e.id);else await db.from("enrolments").insert({listing_id:p.listing_id,user_id:p.user_id,status:"active"})}
if(p.purpose==="subscription"&&p.plan_id){const end=new Date(Date.now()+30*864e5).toISOString();
await db.from("subscriptions").update({status:"expired"}).eq("user_id",p.user_id).eq("status","active");
await db.from("subscriptions").insert({user_id:p.user_id,plan_id:p.plan_id,current_period_end:end})}}
else if(["cancelled","failed","disputed","refunded"].includes(st)&&p.status==="pending")await db.from("payments").update({status:st==="cancelled"?"cancelled":"failed"}).eq("id",p.id);
return new NextResponse("OK")}
