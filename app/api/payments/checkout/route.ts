import {NextResponse} from "next/server";import {userClient,adminClient} from "@/lib/server";import {start,configured,providerName,amount} from "@/lib/payments";
const fail=(error:string,status:number)=>NextResponse.json({error},{status});
export async function POST(req:Request){
const {data:{user}}=await userClient().auth.getUser();if(!user)return fail("Sign in first.",401);
const b=await req.json().catch(()=>({}));const purpose=b.purpose||"subscription";const db=adminClient();
let price:number|null=null,cur="USD",info="",plan_id:string|null=null,listing_id:string|null=null;
const setting=async(k:string)=>amount((await db.from("platform_settings").select("value").eq("key",k).single()).data?.value);
if(purpose==="subscription"){if(typeof b.plan_id!=="string")return fail("Invalid plan.",400);
 const {data:p}=await db.from("plans").select("*").eq("id",b.plan_id).eq("active",true).single();if(!p)return fail("Plan not found.",404);
 price=amount(String(p.price??""));cur=p.currency;info=`NEXORA ${p.name} plan`;plan_id=p.id;if(!price)return fail("Pricing for this plan has not been set yet.",400)}
else if(purpose==="featured_listing"){if(typeof b.listing_id!=="string")return fail("Invalid listing.",400);
 const {data:l}=await db.from("listings").select("id,owner_id,status").eq("id",b.listing_id).single();if(!l||l.owner_id!==user.id||l.status!=="published")return fail("You can only feature your own published listings.",403);
 price=await setting("featured_listing_price");if(!price)return fail("Featured placement is not available yet.",400);info="NEXORA featured listing, 30 days";listing_id=l.id}
else if(purpose==="course"){if(typeof b.listing_id!=="string")return fail("Invalid course.",400);
 const {data:l}=await db.from("listings").select("id,owner_id,status,division,price,title").eq("id",b.listing_id).single();
 if(!l||l.division!=="learn"||l.status!=="published")return fail("Course not found.",404);if(l.owner_id===user.id)return fail("This is your own course.",400);
 price=amount(String(l.price??""));if(!price)return fail("This course is free. Enrol directly.",400);
 const {data:e}=await db.from("enrolments").select("status").eq("listing_id",l.id).eq("user_id",user.id).maybeSingle();if(e&&e.status!=="cancelled")return fail("You are already enrolled.",400);
 info=`NEXORA course: ${String(l.title).slice(0,60)}`;listing_id=l.id}
else if(purpose==="verification_fee"){price=await setting("verification_fee");if(!price)return fail("There is no verification fee.",400);
 const {data:open}=await db.from("payments").select("id").eq("user_id",user.id).eq("purpose","verification_fee").eq("status","paid").is("consumed_at",null).limit(1);if(open?.length)return fail("You already paid. Submit your verification request.",400);info="NEXORA verification fee"}
else return fail("Unknown payment type.",400);
if(!configured())return fail("Payments are not available yet. The payment provider has not been configured.",503);
const {data:pay,error}=await db.from("payments").insert({user_id:user.id,purpose,plan_id,listing_id,amount:price,currency:cur,commission_percent:await setting("commission_percent"),provider:providerName(),status:"pending"}).select("id").single();
if(error||!pay)return fail("Could not start payment.",500);
const r=await start({reference:pay.id,amount:price!,email:user.email!,info});
if(!r.ok){await db.from("payments").update({status:"failed"}).eq("id",pay.id);return fail(r.error,502)}
await db.from("payments").update({provider_ref:r.providerRef,poll_url:r.pollUrl}).eq("id",pay.id);
return NextResponse.json({url:r.redirectUrl})}
