import {canaryWeekKey,weeklySpotlightId} from "./community-achievements";
import type { Prisma } from "@prisma/client";
import { GARAGE_PAGE_SIZE, type GarageFilters } from "./garage-discovery";
import { prisma } from "@/app/lib/prisma";

const carSelection = {
  id: true,
  make: true,
  model: true,
  year: true,
  imageUrl: true,
  description: true,
  color: true,
  engine: true,
  horsepower: true,
  modifications: true,
  ownerId: true,
  createdAt: true,
  owner: { select: { username: true, name: true, avatar: true } },
} as const;

export async function latestPublicCars(limit = 12) {
  try {
    return await prisma.car.findMany({
      take: Math.max(1, Math.min(limit, 24)),
      orderBy: { createdAt: "desc" },
      select: carSelection,
    });
  } catch (error) {
    console.error("Garage list unavailable", error);
    return [];
  }
}

export async function publicCar(id: string) {
  try {
    return await prisma.car.findUnique({ where: { id }, select: carSelection });
  } catch (error) {
    console.error("Garage detail unavailable", error);
    return null;
  }
}


export async function searchPublicCars(filters: { q?: string; make?: string; minYear?: number; maxYear?: number }) {
  const q = (filters.q || "").trim().slice(0, 60);
  const make = (filters.make || "").trim().slice(0, 50);
  const minYear = filters.minYear && filters.minYear >= 1900 && filters.minYear <= 2030 ? filters.minYear : undefined;
  const maxYear = filters.maxYear && filters.maxYear >= 1900 && filters.maxYear <= 2030 ? filters.maxYear : undefined;
  try {
    return await prisma.car.findMany({
      where: {
        ...(q ? { OR: [{ make: { contains: q, mode: "insensitive" } }, { model: { contains: q, mode: "insensitive" } }] } : {}),
        ...(make ? { make: { contains: make, mode: "insensitive" } } : {}),
        ...(minYear || maxYear ? { year: { ...(minYear ? { gte: minYear } : {}), ...(maxYear ? { lte: maxYear } : {}) } } : {}),
      },
      orderBy: { createdAt: "desc" }, take: 48, select: carSelection,
    });
  } catch (error) {
    console.error("Garage search unavailable", error);
    return [];
  }
}

export async function publicCarPhotos(carId: string) {
  if (process.env.COMMUNITY_GALLERY_ENABLED !== "true") return [];
  try {
    return await prisma.carPhoto.findMany({
      where: { carId }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      take: 8, select: { id: true, url: true, caption: true },
    });
  } catch (error) {
    console.error("Garage gallery unavailable", error);
    return [];
  }
}

export async function paginatedPublicCars(filters:GarageFilters) {
  const where:Prisma.CarWhereInput={...(filters.q?{OR:[{make:{contains:filters.q,mode:"insensitive"}},{model:{contains:filters.q,mode:"insensitive"}}]}:{}),...(filters.make?{make:{contains:filters.make,mode:"insensitive"}}:{}),...(filters.minYear||filters.maxYear?{year:{...(filters.minYear?{gte:filters.minYear}:{}),...(filters.maxYear?{lte:filters.maxYear}:{})}}:{})};
  const orderBy:Prisma.CarOrderByWithRelationInput[]=filters.sort==="oldest"?[{year:"asc"},{createdAt:"desc"},{id:"asc"}]:filters.sort==="power"?[{horsepower:{sort:"desc",nulls:"last"}},{createdAt:"desc"},{id:"asc"}]:[{createdAt:"desc"},{id:"asc"}];
  try {
    const total=await prisma.car.count({where});
    const pages=Math.max(1,Math.ceil(total/GARAGE_PAGE_SIZE));
    const page=Math.min(filters.page,pages);
    const cars=await prisma.car.findMany({where,orderBy,skip:(page-1)*GARAGE_PAGE_SIZE,take:GARAGE_PAGE_SIZE,select:carSelection});
    return {cars,total,page,pages,error:false};
  }catch(error){console.error("Garage pagination unavailable",error);return {cars:[],total:0,page:1,pages:1,error:true};}
}
export async function relatedPublicCars(id:string,make:string) {
  try{return await prisma.car.findMany({where:{id:{not:id},make:{equals:make,mode:"insensitive"}},orderBy:[{createdAt:"desc"},{id:"asc"}],take:3,select:carSelection});}catch{return [];}
}

export async function weeklyGarageSpotlight(){
 try{
 const candidates=await prisma.car.findMany({where:{imageUrl:{not:null}},select:{id:true},orderBy:{id:"asc"},take:500});
 const id=weeklySpotlightId(candidates.map(car=>car.id),canaryWeekKey(new Date()));
 return id?await prisma.car.findUnique({where:{id},select:carSelection}):null;
 }catch{return null;}
}
