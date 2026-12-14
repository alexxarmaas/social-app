import "server-only";
import {prisma} from "@/app/lib/prisma";
import {FAVORITE_PAGE_SIZE} from "@/app/lib/favorites";
export function favoritesEnabled(){return process.env.COMMUNITY_FAVORITES_ENABLED==="true";}
const select={id:true,make:true,model:true,year:true,horsepower:true,engine:true,imageUrl:true,owner:{select:{username:true,name:true}}} as const;
export async function savedCarStatus(userId:string,carId:string){
 try{return {ready:true,saved:Boolean(await prisma.carFavorite.findUnique({where:{userId_carId:{userId,carId}},select:{carId:true}}))};}catch{return {ready:false,saved:false};}
}
export async function listSavedCars(userId:string,requestedPage:number){
 try{
 const total=await prisma.carFavorite.count({where:{userId}});
 const pages=Math.max(1,Math.ceil(total/FAVORITE_PAGE_SIZE)),page=Math.min(requestedPage,pages);
 const rows=await prisma.carFavorite.findMany({where:{userId},select:{car:{select}},orderBy:[{createdAt:"desc"},{carId:"asc"}],skip:(page-1)*FAVORITE_PAGE_SIZE,take:FAVORITE_PAGE_SIZE});
 return {ready:true,cars:rows.map(r=>r.car),total,pages,page};
 }catch{return {ready:false,cars:[],total:0,pages:1,page:1};}
}
