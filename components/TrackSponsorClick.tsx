"use client";
import { track } from "@vercel/analytics/react";
import type {ReactNode} from "react";
import type {SponsorPlacement,SponsorDestination} from "@/app/lib/sponsor-visibility";
interface Props {
 sponsorName:string;websiteUrl:string;children:ReactNode;className?:string;
 placement?:SponsorPlacement;partnerId?:string;destination?:SponsorDestination;
}
export default function TrackSponsorClick({sponsorName,websiteUrl,children,className,placement="directory",partnerId,destination="website"}:Props){
 function clicked(){
  try{track("Sponsor_Outbound_Click",{sponsor:sponsorName,placement});}catch{/* Existing analytics is optional. */}
  if(partnerId)void fetch("/api/sponsors/click",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({partnerId,placement,destination}),keepalive:true,credentials:"omit"}).catch(()=>{});
 }
 return <a href={websiteUrl} target="_blank" rel="noopener noreferrer" onClick={clicked} className={className}>{children}</a>;
}
