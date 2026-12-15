import {createBrowserClient} from "@supabase/ssr";
export const configured=!!process.env.NEXT_PUBLIC_SUPABASE_URL&&!!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const supabase=()=>createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL||"http://localhost",process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||"anon");
export const ROLES=[["student","Student"],["job_seeker","Job seeker"],["employer","Employer"],["agent","Property agent"],["owner","Property owner"],["provider","Service provider"],["seller","Seller"],["rental_provider","Rental provider"],["instructor","Instructor"],["business","Business"]] as const;
