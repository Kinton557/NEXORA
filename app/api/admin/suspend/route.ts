import {NextResponse} from "next/server";import {userClient,adminClient} from "@/lib/server";
export async function POST(req:Request){
const {data:{user}}=await userClient().auth.getUser();if(!user)return NextResponse.json({error:"Sign in first."},{status:401});
const db=adminClient();const {data:r}=await db.from("user_roles").select("role").eq("user_id",user.id).eq("role","admin");
if(!r?.length)return NextResponse.json({error:"Admins only."},{status:403});
const {user_id,suspend}=await req.json().catch(()=>({}));if(typeof user_id!=="string"||typeof suspend!=="boolean")return NextResponse.json({error:"Invalid request."},{status:400});
if(user_id===user.id)return NextResponse.json({error:"You cannot suspend yourself."},{status:400});
const {error}=await db.auth.admin.updateUserById(user_id,{ban_duration:suspend?"876000h":"none"});if(error)return NextResponse.json({error:error.message},{status:500});
await db.from("profiles").update({suspended:suspend}).eq("id",user_id);return NextResponse.json({ok:true})}
