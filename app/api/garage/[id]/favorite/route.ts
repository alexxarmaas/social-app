import {NextRequest,NextResponse} from "next/server";
import {getServerSession} from "next-auth";
import {authOptions} from "@/app/lib/auth";
import {prisma} from "@/app/lib/prisma";
import {persistentRateLimit} from "@/app/lib/community-security";
import {blocksPreviewMutation} from "@/app/lib/staging-guard";
import {favoritesEnabled} from "@/app/lib/favorite-store";
import {MAX_CAR_FAVORITES} from "@/app/lib/favorites";
import {z} from "zod";
const reply=(body:object,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
type Params={params:Promise<{id:string}>};
async function mutate(request:NextRequest,{params}:Params,saved:boolean){
 if(!favoritesEnabled()||blocksPreviewMutation(request.method,process.env,request.nextUrl.pathname))return reply({error:"Favoritos no disponibles."},503);
 if(request.headers.get("origin")!==request.nextUrl.origin)return reply({error:"Origen no permitido."},403);
 const userId=(await getServerSession(authOptions))?.user?.id;if(!userId)return reply({error:"Inicia sesión."},401);
 const {id:carId}=await params;if(!z.string().uuid().safeParse(carId).success)return reply({error:"Coche no encontrado."},404);
 try{
 const account=await prisma.user.findUnique({where:{id:userId},select:{id:true}});if(!account)return reply({error:"Cuenta no disponible."},403);
 if(!(await persistentRateLimit("car-favorite:"+userId,60,3600)).allowed)return reply({error:"Demasiadas solicitudes."},429);
 if(!saved){await prisma.carFavorite.deleteMany({where:{userId,carId}});return reply({saved:false});}
 const result=await prisma.$transaction(async tx=>{
 // Serialize writes per user so the collection limit is enforced concurrently.
 await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(hashtextextended(${"car-favorite:"+userId},0))`;
 const car=await tx.car.findUnique({where:{id:carId},select:{id:true,ownerId:true}});
 if(!car)return "missing";
 const exists=await tx.carFavorite.findUnique({where:{userId_carId:{userId,carId}},select:{carId:true}});
 if(exists)return "saved";
 if(await tx.carFavorite.count({where:{userId}})>=MAX_CAR_FAVORITES)return "limit";
 await tx.carFavorite.create({data:{userId,carId}});return "saved";
 });
 if(result==="missing")return reply({error:"Coche no encontrado."},404);
 if(result==="limit")return reply({error:"Has alcanzado el límite de favoritos."},409);
 return reply({saved:true});
 }catch{return reply({error:"No se pudo actualizar tu colección."},503);}
}
export async function POST(request:NextRequest,params:Params){return mutate(request,params,true);}
export async function DELETE(request:NextRequest,params:Params){return mutate(request,params,false);}
