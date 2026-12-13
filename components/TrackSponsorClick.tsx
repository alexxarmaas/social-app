"use client";

import { track } from "@vercel/analytics/react";
import { ReactNode } from "react";
import type {SponsorPlacement} from "@/app/lib/sponsor-metrics";
import {recordSponsorMetric} from "@/components/partners/SponsorImpression";

interface TrackSponsorClickProps {
  sponsorName: string;
  websiteUrl: string;
  children: ReactNode;
  className?: string;
  placement?: SponsorPlacement;
  partnerId?: string;
  metricKind?: "website" | "instagram";
  metricsEnabled?: boolean;
}

export default function TrackSponsorClick({ sponsorName, websiteUrl, children, className, placement = "directory", partnerId, metricKind="website", metricsEnabled=false }: TrackSponsorClickProps) {
  return (
    <a
      href={websiteUrl}
      target="_blank"
      rel="noreferrer"
      onClick={() => {if(metricsEnabled&&partnerId)recordSponsorMetric(partnerId,placement,metricKind);track("Sponsor_Outbound_Click", { sponsor: sponsorName, placement });}}
      className={className}
    >
      {children}
    </a>
  );
}
