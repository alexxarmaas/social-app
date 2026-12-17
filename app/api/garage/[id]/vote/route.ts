import {NextRequest,NextResponse} from "next/server";
import {getServerSession} from "next-auth";
import {authOptions} from "@/app/lib/auth";
import {prisma} from "@/app/lib/prisma";
import {persistentRateLimit} from "@/app/lib/community-security";
import {blocksPreviewMutation} from "@/app/lib/staging-guard";
import {garageVotingEnabled} from "@/app/lib/garage-voting-store";
import {currentVoteWeek,voterEligible,voteInputSchema} from "@/app/lib/garage-voting";
import {safeCarImage} from "@/app/lib/community";
import {z} from "zod";
const reply=(body:object,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
type Params={params:Promise<{id:string}>};
async function mutate(request:NextRequest,{params}:Params,cast:boolean){
 if(!garageVotingEnabled()||blocksPreviewMutation(request.method,process.env,request.nextUrl.pathname))return reply({error:"Votaciones no disponibles."},503);
 if(request.headers.get("origin")!==request.nextUrl.origin)return reply({error:"Origen no permitido."},403);
 const userId=(await getServerSession(authOptions))?.user?.id;if(!userId)return reply({error:"Inicia sesión."},401);
 const {id:carId}=await params;if(!z.string().uuid().safeParse(carId).success)return reply({error:"Proyecto no encontrado."},404);
 let body:unknown;try{const raw=await request.text();if(raw.length>256)return reply({error:"Solicitud demasiado grande."},413);body=JSON.parse(raw);}catch{return reply({error:"Solicitud incorrecta."},400);}
 const parsed=voteInputSchema.safeParse(body);if(!parsed.success)return reply({error:"Semana incorrecta."},400);
 const week=parsed.data.week;
 if(week!==currentVoteWeek().key)return reply({error:"Ha cambiado la semana. Recarga la página."},409);
 try{
 const account=await prisma.user.findUnique({where:{id:userId},select:{verificationRequired:true,emailVerifiedAt:true}});
 if(!voterEligible(account))return reply({error:"Tu cuenta debe cumplir la verificación requerida."},403);
 if(!(await persistentRateLimit("garage-vote:"+userId,30,3600)).allowed)return reply({error:"Demasiadas solicitudes."},429);
 const result=await prisma.$transaction(async tx=>{
 await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(hashtextextended(${"garage-vote:"+userId},0))`;
 const current=currentVoteWeek();if(current.key!==week)return {error:"Ha cambiado la semana. Recarga la página.",status:409} as const;
 if(cast){
 const car=await tx.car.findUnique({where:{id:carId},select:{ownerId:true,imageUrl:true,make:true,model:true}});
 if(!car||!safeCarImage(car.imageUrl))return {error:"El proyecto necesita una fotografía válida.",status:404} as const;
 if(car.ownerId===userId)return {error:"No puedes votar tu propio proyecto.",status:403} as const;
 const previous=await tx.carWeeklyVote.findUnique({where:{userId_weekStart:{userId,weekStart:current.date}},select:{carId:true}});
 await tx.carWeeklyVote.upsert({where:{userId_weekStart:{userId,weekStart:current.date}},create:{userId,weekStart:current.date,carId},update:{carId}});
 if(previous?.carId!==carId){
   // One anonymous, grouped notification per car per week. Never send the voter ID.
   const id="garage-vote-"+week+"-"+carId;
   const message="Tu "+car.make+" "+car.model+" ha recibido un voto esta semana.";
   await tx.notification.upsert({
     where:{id},
     create:{id,type:"GARAGE_VOTE",userId:car.ownerId,actorId:car.ownerId,message},
     update:{message,read:false,createdAt:new Date()}
   });
 }
 }else await tx.carWeeklyVote.deleteMany({where:{userId,weekStart:current.date,carId}});
 const [count,selection]=await Promise.all([tx.carWeeklyVote.count({where:{carId,weekStart:current.date}}),tx.carWeeklyVote.findUnique({where:{userId_weekStart:{userId,weekStart:current.date}},select:{carId:true}})]);
 return {selected:selection?.carId===carId,hasVote:Boolean(selection),count,week:current.key} as const;
 });
 if("error" in result)return reply({error:result.error},result.status);
 return reply(result);
 }catch{return reply({error:"No se pudo actualizar el voto."},503);}
}
export async function POST(request:NextRequest,params:Params){return mutate(request,params,true);}
export async function DELETE(request:NextRequest,params:Params){return mutate(request,params,false);}
