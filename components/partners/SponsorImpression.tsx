"use client";
import {useEffect,useRef} from "react";
import type {SponsorPlacement,SponsorKind} from "@/app/lib/sponsor-metrics";
export function recordSponsorMetric(partnerId:string,placement:SponsorPlacement,kind:SponsorKind){
 if(navigator.doNotTrack==="1"||(navigator as Navigator&{globalPrivacyControl?:boolean}).globalPrivacyControl)return;
 void fetch("/api/sponsor-metrics",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({partnerId,placement,kind}),credentials:"omit",referrerPolicy:"no-referrer",keepalive:true}).catch(()=>{});
}
export default function SponsorImpression({partnerId,placement}:{partnerId:string;placement:SponsorPlacement}){
 const marker=useRef<HTMLSpanElement>(null);
 useEffect(()=>{
 const target=marker.current?.parentElement;if(!target||!("IntersectionObserver" in window))return;
 let sent=false,visible=false,timer:ReturnType<typeof setTimeout>|undefined;
 const cancel=()=>{if(timer!==undefined){clearTimeout(timer);timer=undefined;}};
 const check=()=>{cancel();if(!sent&&visible&&document.visibilityState==="visible")timer=setTimeout(()=>{if(!sent&&visible&&document.visibilityState==="visible"){sent=true;recordSponsorMetric(partnerId,placement,"impression");observer.disconnect();}},1000);};
 const observer=new IntersectionObserver(entries=>{visible=Boolean(entries[0]?.isIntersecting&&entries[0].intersectionRatio>=0.5);check();},{threshold:[0,0.5]});
 observer.observe(target);document.addEventListener("visibilitychange",check);
 return()=>{cancel();observer.disconnect();document.removeEventListener("visibilitychange",check);};
 },[partnerId,placement]);
 return <span ref={marker} hidden aria-hidden="true"/>;
}
