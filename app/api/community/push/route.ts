import {NextRequest,NextResponse} from "next/server";
import {getServerSession} from "next-auth";
import {authOptions} from "@/app/lib/auth";
import {prisma} from "@/app/lib/prisma";
import {persistentRateLimit} from "@/app/lib/community-security";
import {blocksPreviewMutation} from "@/app/lib/staging-guard";
import {pushRequestSchema,allowedPushEndpoint} from "@/app/lib/push-validation";
import {pushConfig} from "@/app/lib/push-config";
import webpush from "web-push";
export const runtime="nodejs";
const reply=(body:object,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
export async function POST(request:NextRequest){
 if(blocksPreviewMutation(request.method,process.env,request.nextUrl.pathname))return reply({error:"Vista previa de solo lectura."},503);
 if(request.headers.get("origin")!==request.nextUrl.origin)return reply({error:"Origen no permitido."},403);
 const session=await getServerSession(authOptions);const userId=session?.user?.id;if(!userId)return reply({error:"Inicia sesión."},401);
 let body:unknown;try{const raw=await request.text();if(raw.length>6000)return reply({error:"Solicitud demasiado grande."},413);body=JSON.parse(raw);}catch{return reply({error:"Solicitud incorrecta."},400);}
 const parsed=pushRequestSchema.safeParse(body);if(!parsed.success)return reply({error:"Suscripción o proveedor no compatible."},400);
 const data=parsed.data;
 try{
 const account=await prisma.user.findUnique({where:{id:userId},select:{id:true}});if(!account)return reply({error:"Cuenta no disponible."},403);
 if(!(await persistentRateLimit("push:"+userId+":"+data.action,data.action==="test"?3:20,3600)).allowed)return reply({error:"Demasiadas solicitudes. Inténtalo más tarde."},429);
 if(data.action==="unsubscribe"){await prisma.pushSubscription.deleteMany({where:{userId,endpoint:data.endpoint}});return reply({ok:true});}
 const config=pushConfig();if(!config)return reply({error:"Notificaciones aún no habilitadas."},503);
 if(data.action==="subscribe"){
 const result=await prisma.$transaction(async tx=>{
 // Serialize registration per user and per endpoint without exposing endpoint data.
 await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(hashtextextended(${"push-user:"+userId},0))`;
 await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(hashtextextended(${"push-endpoint:"+data.endpoint},0))`;
 const foreign=await tx.pushSubscription.findFirst({where:{endpoint:data.endpoint,userId:{not:userId}},select:{id:true}});if(foreign)return "foreign";
 const existing=await tx.pushSubscription.findUnique({where:{userId_endpoint:{userId,endpoint:data.endpoint}},select:{id:true}});
 if(!existing&&await tx.pushSubscription.count({where:{userId}})>=5)return "limit";
 await tx.pushSubscription.upsert({where:{userId_endpoint:{userId,endpoint:data.endpoint}},create:{userId,endpoint:data.endpoint,p256dh:data.p256dh,auth:data.auth},update:{p256dh:data.p256dh,auth:data.auth}});return "ok";
 });
 if(result==="foreign")return reply({error:"Este dispositivo está vinculado a otra cuenta. Desactiva la suscripción del navegador y vuelve a activarla."},409);
 if(result==="limit")return reply({error:"Límite de cinco dispositivos alcanzado."},409);
 return reply({ok:true});
 }
 const subscription=await prisma.pushSubscription.findUnique({where:{userId_endpoint:{userId,endpoint:data.endpoint}},select:{id:true,endpoint:true,p256dh:true,auth:true}});
 if(!subscription||!allowedPushEndpoint(subscription.endpoint))return reply({error:"Activa las notificaciones en este dispositivo primero."},404);
 try{
 await webpush.sendNotification({endpoint:subscription.endpoint,keys:{p256dh:subscription.p256dh,auth:subscription.auth}},JSON.stringify({kind:"test"}),{vapidDetails:{subject:config.subject,publicKey:config.publicKey,privateKey:config.privateKey},TTL:60,timeout:5000,urgency:"normal"});
 return reply({ok:true,message:"El proveedor aceptó la prueba. Comprueba si llega al dispositivo."});
 }catch(e){const code=e&&typeof e==="object"&&"statusCode" in e?e.statusCode:null;if(code===404||code===410){await prisma.pushSubscription.deleteMany({where:{id:subscription.id,userId}});return reply({error:"Suscripción caducada. Desactívala y vuelve a activarla."},410);}return reply({error:"El proveedor no aceptó la prueba."},502);}
 }catch{return reply({error:"No se pudo gestionar la suscripción."},503);}
}
