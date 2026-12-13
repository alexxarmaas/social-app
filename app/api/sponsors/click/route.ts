import {NextRequest,NextResponse} from "next/server";
import {prisma} from "@/app/lib/prisma";
import {getPublicPartner} from "@/app/lib/tramassso-content";
import {persistentRateLimit} from "@/app/lib/community-security";
import {blocksPreviewMutation} from "@/app/lib/staging-guard";
import {sponsorClickSchema,sponsorDay} from "@/app/lib/sponsor-visibility";
const empty=()=>new NextResponse(null,{status:204,headers:{"Cache-Control":"no-store"}});
export async function POST(request:NextRequest){
 // Aggregate only explicit clicks, never infer visits or unique people.
 if(blocksPreviewMutation(request.method,process.env,request.nextUrl.pathname))return empty();
 if(request.headers.get("origin")!==request.nextUrl.origin||request.headers.get("sec-fetch-site")!=="same-origin")return empty();
 try{
 const raw=await request.text();if(raw.length>1024)return empty();
 const parsed=sponsorClickSchema.safeParse(JSON.parse(raw));if(!parsed.success)return empty();
 const {partnerId,placement,destination}=parsed.data;
 // A shared cap per known campaign dimension, not per visitor or device.
 const {partner}=await getPublicPartner(partnerId);if(!partner)return empty();
 if(["home","garage","clubs"].includes(placement)&&!partner.is_featured)return empty();
 const target=destination==="website"?partner.website_url:partner.instagram_url;
 if(!target)return empty();
 if(!(await persistentRateLimit("sponsor-click:"+partnerId+":"+placement+":"+destination,120,60)).allowed)return empty();
 const day=sponsorDay(new Date());
 await prisma.$executeRaw`INSERT INTO public."SponsorClickDaily" ("day","partnerId","placement","destination","clicks") VALUES (${day}::date,${partnerId},${placement},${destination},1) ON CONFLICT ("day","partnerId","placement","destination") DO UPDATE SET "clicks"=public."SponsorClickDaily"."clicks"+1`;
 }catch{/* Tracking must never block navigation. */}
 return empty();
}
