"use client";
import {useParams,notFound} from "next/navigation";import {DIVS} from "@/lib/divisions";import ListingForm from "@/components/ListingForm";
export default function P(){const {division}=useParams<{division:string}>();if(!DIVS[division])notFound();return <ListingForm division={division}/>}
