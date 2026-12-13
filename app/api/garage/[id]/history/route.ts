import {NextRequest,NextResponse} from "next/server";
import {getServerSession} from "next-auth";
import {authOptions} from "@/app/lib/auth";
import {prisma} from "@/app/lib/prisma";
import {persistentRateLimit} from "@/app/lib/community-security";
import {projectEntrySchema,updateProjectEntrySchema,deleteProjectEntrySchema,projectDatabaseData} from "@/app/lib/project-history";
import {blocksPreviewMutation} from "@/app/lib/staging-guard";
type Context={params:Promise<{id:string}>};
const response=(message:string,status:number)=>NextResponse.json({error:message},{status});
async function mutate(request:NextRequest,{params}:Context){
 if(blocksPreviewMutation(request.method,process.env,request.nextUrl.pathname))return response("Vista previa de solo lectura.",503);
 const origin=request.headers.get("origin");if(origin&&origin!==request.nextUrl.origin)return response("Origen no permitido.",403);
 const session=await getServerSession(authOptions);const ownerId=session?.user?.id;if(!ownerId)return response("Inicia sesión.",401);
 const limit=await persistentRateLimit("garage-history:"+ownerId,40,3600);if(!limit.allowed)return response("Demasiadas solicitudes o servicio no disponible.",429);
 const {id:carId}=await params;
 let body:unknown;try{const raw=await request.text();if(raw.length>16000)return response("Solicitud demasiado grande.",413);body=JSON.parse(raw);}catch{return response("Solicitud incorrecta.",400);}
 try{
 if(request.method==="POST"){
   const parsed=projectEntrySchema.safeParse(body);if(!parsed.success)return response("Revisa la fecha, categoría, título y descripción.",400);
   const result=await prisma.$transaction(async tx=>{
     // Serialize additions for each car; ownership is checked in the same locked query.
     const rows=await tx.$queryRaw<Array<{id:string}>>`SELECT id FROM public."Car" WHERE id=${carId} AND "ownerId"=${ownerId} FOR UPDATE`;
     if(!rows.length)return "missing";
     if(await tx.carProjectEntry.count({where:{carId}})>=100)return "limit";
     await tx.carProjectEntry.create({data:{carId,...projectDatabaseData(parsed.data)}});return "ok";
   });
   if(result==="missing")return response("Vehículo no encontrado.",404);if(result==="limit")return response("Máximo de 100 entradas por proyecto.",409);
 }else if(request.method==="PATCH"){
   const parsed=updateProjectEntrySchema.safeParse(body);if(!parsed.success)return response("Datos incorrectos.",400);
   const {entryId,...data}=parsed.data;const updated=await prisma.carProjectEntry.updateMany({where:{id:entryId,carId,car:{ownerId}},data:projectDatabaseData(data)});if(!updated.count)return response("Entrada no encontrada.",404);
 }else{
   const parsed=deleteProjectEntrySchema.safeParse(body);if(!parsed.success)return response("Datos incorrectos.",400);
   const deleted=await prisma.carProjectEntry.deleteMany({where:{id:parsed.data.entryId,carId,car:{ownerId}}});if(!deleted.count)return response("Entrada no encontrada.",404);
 }
 return NextResponse.json({ok:true},{status:request.method==="POST"?201:200,headers:{"Cache-Control":"private, no-store"}});
 }catch(error){console.error("Garage history mutation unavailable",error instanceof Error?error.name:"unknown");return response("No hemos podido guardar el historial.",503);}
}
export async function POST(request:NextRequest,context:Context){return mutate(request,context);}
export async function PATCH(request:NextRequest,context:Context){return mutate(request,context);}
export async function DELETE(request:NextRequest,context:Context){return mutate(request,context);}
