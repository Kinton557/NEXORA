import {supabase,configured} from "./supabase";
export type Listing={id:string;owner_id:string;division:string;title:string;description:string|null;price:number|null;location:string|null;category:string|null;images:string[];details:Record<string,any>;contact:string|null;status:string;created_at:string;featured?:boolean;featured_until?:string|null};
const d=(id:string,division:string,title:string,description:string,price:number|null,location:string,category:string,details:any={}):Listing=>({id:"demo-"+id,owner_id:"demo",division,title,description,price,location,category,images:[],details,contact:null,status:"published",created_at:"2026-12-01"});
export const DEMO:Listing[]=[
d("1","learn","Graphic Design Fundamentals","Learn layout, colour and branding with Figma.",25,"Online","Design",{level:"Beginner",duration:"6 weeks"}),
d("2","learn","Full-Stack Web Development","HTML, React and databases from scratch.",60,"Online","Programming",{level:"Intermediate",duration:"10 weeks"}),
d("3","careers","Graphic Designer","Create social media and print designs for our agency.",450,"Harare","Design",{type:"Full-time",company:"Demo Agency"}),
d("4","careers","Junior Accountant","Support bookkeeping and monthly reports.",350,"Bulawayo","Admin",{type:"Full-time",company:"Demo Co"}),
d("5","property","3-bedroom house, Borrowdale","Secure house with garden and borehole.",185000,"Harare","House",{mode:"Sale",bedrooms:3,bathrooms:2,size:220}),
d("6","property","2-bed apartment to rent","Modern flat close to the CBD.",600,"Harare","Apartment",{mode:"Rent",bedrooms:2,bathrooms:1,size:85}),
d("7","rentals","Toyota Hilux double cab","Self-drive or with driver, fuel excluded.",90,"Harare","Vehicle",{unit:"Day"}),
d("8","rentals","Generator 5kVA","Reliable power for events and sites.",35,"Mutare","Equipment",{unit:"Day"}),
d("9","services","Freelance Graphic Designer","Logos, flyers and brand identity.",30,"Harare","Design",{experience:5}),
d("10","services","Licensed Electrician","Wiring, repairs and installations.",20,"Bulawayo","Electrical",{experience:8}),
d("11","market","Samsung Galaxy A54","Barely used, with box and charger.",230,"Harare","Electronics",{condition:"Second-hand",stock:1}),
d("12","market","Graphic design printer paper A3","Pack of 100 sheets, premium weight.",18,"Gweru","Business",{condition:"New",stock:40})];
DEMO.sort((a,b)=>Number(a.id.slice(5))%6-Number(b.id.slice(5))%6);
export const clean=(q:string)=>q.replace(/[,()%*\\:"']/g," ").trim().slice(0,60);
export type Q={detail?:{k:string;v:string};categories?:string[];q?:string;division?:string;location?:string;maxPrice?:number;limit?:number;owner?:string};
export async function search(p:Q):Promise<{items:Listing[];demo:boolean}>{
const q=clean(p.q||""),loc=clean(p.location||"");
if(!configured){const k=q.toLowerCase(),l=loc.toLowerCase();
return{demo:true,items:DEMO.filter(x=>(!p.division||x.division===p.division)&&(!k||(x.title+" "+x.description+" "+x.category).toLowerCase().includes(k))&&(!l||(x.location||"").toLowerCase().includes(l))&&(!p.detail||String(x.details?.[p.detail.k])===p.detail.v)&&(!p.categories?.length||p.categories.includes(x.category||""))&&(p.maxPrice==null||(x.price??0)<=p.maxPrice)).slice(0,p.limit||50)}}
let r=supabase().from("listings").select("*").eq("status","published").order("featured",{ascending:false}).order("created_at",{ascending:false}).limit(p.limit||50);
if(p.division)r=r.eq("division",p.division);if(loc)r=r.ilike("location",`%${loc}%`);if(p.maxPrice!=null)r=r.lte("price",p.maxPrice);
if(p.detail)r=r.contains("details",{[p.detail.k]:p.detail.v});if(p.categories?.length)r=r.in("category",p.categories.map(clean));
if(q)r=r.or(`title.ilike.%${q}%,description.ilike.%${q}%,category.ilike.%${q}%`);
const {data}=await r;return{demo:false,items:(data||[]) as Listing[]}}
export const money=(n:number|null)=>n==null?"—":n===0?"Free":"$"+n.toLocaleString();

export const priceNote=(l:Listing)=>l.division==="rentals"?`/ ${String(l.details?.unit||"day").toLowerCase()}`:l.division==="careers"?"/ month":l.division==="property"&&l.details?.mode==="Rent"?"/ month":"";
