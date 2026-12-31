"use client";
import { useEffect, useRef } from "react";
import { track } from "@vercel/analytics/react";
import type { GrowthSource } from "@/app/lib/growth";

export default function GrowthLandingVisit({ source }: { source: GrowthSource }) {
  const sent = useRef(false);
  useEffect(()=>{
    if (!sent.current) {
      sent.current = true;
      try {
        if (source !== "web") sessionStorage.setItem("trm.channel", source);
      } catch { /* Storage is optional. */ }
      track("Community_Invitation_Visit",{source});
    }
  },[source]);
  return null;
}
