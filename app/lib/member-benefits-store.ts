import "server-only";
import {prisma} from "@/app/lib/prisma";
import {listPublicPartners} from "@/app/lib/tramassso-content";
const select={id:true,partnerId:true,title:true,description:true,terms:true,startsAt:true,endsAt:true} as const;
export async function listLiveBenefits(partnerId?:string){
 try{const now=new Date();const [{partners,error},benefits]=await Promise.all([listPublicPartners(),prisma.memberBenefit.findMany({where:{active:true,startsAt:{lte:now},endsAt:{gt:now},...(partnerId?{partnerId}:{})},select,orderBy:[{endsAt:"asc"},{id:"asc"}],take:100})]);if(error)return [];
 const names=new Map(partners.map(p=>[p.id,p.name]));
 return benefits.flatMap(b=>{const partnerName=names.get(b.partnerId);return partnerName?[{...b,partnerName}]:[];});
 }catch{return [];}
}
export async function listAdminBenefits(){try{const rows=await prisma.memberBenefit.findMany({orderBy:{updatedAt:"desc"},take:200});return {ready:true,items:rows.map(b=>({...b,startsAt:b.startsAt.toISOString(),endsAt:b.endsAt.toISOString(),createdAt:b.createdAt.toISOString(),updatedAt:b.updatedAt.toISOString()}))};}catch{return {ready:false,items:[]};}}
export type AdminBenefit=Awaited<ReturnType<typeof listAdminBenefits>>["items"][number];
