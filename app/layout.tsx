import "./globals.css";import type {Metadata,Viewport} from "next";import Shell from "@/components/Shell";
export const metadata:Metadata={title:"NEXORA — Everything. Connected.",description:"Learn, work, discover, trade and grow. One account for courses, jobs, property, rentals, services and a marketplace.",icons:{icon:"/icons/icon-192.png",apple:"/icons/apple-touch-icon.png"}};
export const viewport:Viewport={themeColor:"#0B1424",width:"device-width",initialScale:1};
export default function Root({children}:{children:React.ReactNode}){return(
<html lang="en"><body><Shell>{children}</Shell>
<script dangerouslySetInnerHTML={{__html:"if('serviceWorker' in navigator)navigator.serviceWorker.getRegistrations().then(function(r){r.forEach(function(x){x.unregister()})})"}}/></body></html>)}
