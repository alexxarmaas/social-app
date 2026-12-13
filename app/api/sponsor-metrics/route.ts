import {NextRequest,NextResponse} from "next/server";
import {prisma} from "@/app/lib/prisma";
import {sponsorEventSchema,sponsorDay} from "@/app/lib/sponsor-metrics";
import {sponsorMetricsEnabled} from "@/app/lib/sponsor-metrics-config";
import {persistentRateLimit} from "@/app/lib/community-security";
const response=(status:number)=>new NextResponse(null,{status,headers:{"Cache-Control":"no-store"}});
export async function POST(request:NextRequest){
 if(!sponsorMetricsEnabled())return response(204);
 if(request.headers.get("origin")!==request.nextUrl.origin||request.headers.get("sec-fetch-site")==="cross-site")return response(403);
 if(request.headers.get("sec-gpc")==="1"||request.headers.get("dnt")==="1")return response(204);
 if(!request.headers.get("content-type")?.startsWith("application/json"))return response(415);
 let body:unknown;try{const raw=await request.text();if(raw.length>512)return response(413);body=JSON.parse(raw);}catch{return response(400);}
 const parsed=sponsorEventSchema.safeParse(body);if(!parsed.success)return response(400);
 const {partnerId,placement,kind}=parsed.data;
 try{
 // One shared budget, no per-visitor identifiers. SQL also bounds each daily counter.
 if(!(await persistentRateLimit("sponsor-metrics-global",600,60)).allowed)return response(429);
 const day=sponsorDay(new Date());
 await prisma.$executeRaw`INSERT INTO public."SponsorMetricDaily" ("partnerId","day","placement","kind","count")
 SELECT p.id,${day}::date,${placement},${kind},1 FROM public.partners p
 WHERE p.id=${partnerId}::uuid
 AND (${placement} IN ('directory','profile') OR p.is_featured)
 AND (${kind}='impression' OR (${kind}='website' AND nullif(p.website_url,'') IS NOT NULL) OR (${kind}='instagram' AND nullif(p.instagram_url,'') IS NOT NULL))
 ON CONFLICT ("partnerId","day","placement","kind") DO UPDATE SET "count"=public."SponsorMetricDaily"."count"+1
 WHERE public."SponsorMetricDaily"."count"<10000`;
 return response(204);
 }catch{return response(503);}
}
