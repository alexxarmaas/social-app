import {NextRequest,NextResponse} from "next/server";
import {getServerSession} from "next-auth";
import {authOptions} from "@/app/lib/auth";
import {prisma} from "@/app/lib/prisma";
import {persistentRateLimit} from "@/app/lib/community-security";
import {getPublicPartner} from "@/app/lib/tramassso-content";
import {z} from "zod";
const reply=(body:object,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
export async function POST(request:NextRequest,{params}:{params:Promise<{id:string}>}){
 if(request.headers.get("origin")&&request.headers.get("origin")!==request.nextUrl.origin)return reply({error:"Origen no permitido."},403);
 const session=await getServerSession(authOptions);if(!session?.user?.id)return reply({error:"Inicia sesión."},401);
 const {id}=await params;if(!z.string().uuid().safeParse(id).success)return reply({error:"Beneficio no encontrado."},404);
 try{
 const member=await prisma.user.findUnique({where:{id:session.user.id},select:{id:true}});if(!member)return reply({error:"Cuenta no disponible."},403);
 if(!(await persistentRateLimit("benefit-code:"+member.id,30,3600)).allowed)return reply({error:"Demasiadas solicitudes."},429);
 const now=new Date();const b=await prisma.memberBenefit.findFirst({where:{id,active:true,startsAt:{lte:now},endsAt:{gt:now}},select:{code:true,partnerId:true}});
 if(!b)return reply({error:"Beneficio no disponible."},404);
 const {partner}=await getPublicPartner(b.partnerId);if(!partner)return reply({error:"Beneficio no disponible."},404);
 return reply({code:b.code,message:b.code?"Presenta este código según las condiciones del colaborador.":"Consulta las condiciones directamente con el colaborador."});
 }catch{return reply({error:"No se pudo consultar el beneficio."},503);}
}
