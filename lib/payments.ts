import {createHash,timingSafeEqual} from "crypto";
// Payment abstraction. Only "paynow" is implemented. It is UNTESTED until you add real Paynow merchant credentials.
export type Checkout={reference:string;amount:number;email:string;info:string};
export type Started={ok:true;redirectUrl:string;providerRef:string;pollUrl:string}|{ok:false;error:string};
export const providerName=()=>process.env.PAYMENT_PROVIDER||"paynow";
export const configured=()=>providerName()==="paynow"&&!!process.env.PAYNOW_INTEGRATION_ID&&!!process.env.PAYNOW_INTEGRATION_KEY&&!!process.env.APP_URL;
const key=()=>process.env.PAYNOW_INTEGRATION_KEY||"";
export const sign=(vals:string[])=>createHash("sha512").update(vals.join("")+key()).digest("hex").toUpperCase();
export function verify(entries:[string,string][]){const h=entries.find(([k])=>k.toLowerCase()==="hash")?.[1]||"";
const calc=sign(entries.filter(([k])=>k.toLowerCase()!=="hash").map(([,v])=>v));const a=Buffer.from(calc),b=Buffer.from(h.toUpperCase());return a.length===b.length&&timingSafeEqual(a,b)}
export async function start(c:Checkout):Promise<Started>{
if(!configured())return{ok:false,error:"Payments are not configured."};
const f:[string,string][]=[["id",process.env.PAYNOW_INTEGRATION_ID!],["reference",c.reference],["amount",c.amount.toFixed(2)],["additionalinfo",c.info],
["returnurl",process.env.APP_URL+"/payments"],["resulturl",process.env.APP_URL+"/api/payments/webhook"],["authemail",c.email],["status","Message"]];
const body=new URLSearchParams([...f,["hash",sign(f.map(([,v])=>v))]]);
try{const r=await fetch("https://www.paynow.co.zw/interface/initiatetransaction",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body});
const e=[...new URLSearchParams(await r.text()).entries()] as [string,string][];const g=(k:string)=>e.find(([x])=>x.toLowerCase()===k)?.[1]||"";
if(g("status").toLowerCase()!=="ok")return{ok:false,error:g("error")||"Provider rejected the request."};
if(!verify(e))return{ok:false,error:"Provider response failed signature check."};
return{ok:true,redirectUrl:g("browserurl"),providerRef:g("paynowreference")||c.reference,pollUrl:g("pollurl")}}catch{return{ok:false,error:"Could not reach the payment provider."}}}

export const amount=(v:string|null|undefined):number|null=>{if(!v||!/^\d+(\.\d+)?$/.test(v.trim()))return null;const n=Number(v);return n>0?n:null};
