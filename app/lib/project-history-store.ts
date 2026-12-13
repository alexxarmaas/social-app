import "server-only";
import {prisma} from "@/app/lib/prisma";
import {projectEntrySchema,type ProjectEntry} from "@/app/lib/project-history";
const selection={id:true,occurredOn:true,category:true,title:true,description:true,isPublic:true} as const;
type Row={id:string;occurredOn:Date;category:string;title:string;description:string;isPublic:boolean};
function serialize(rows:Row[]):ProjectEntry[]{return rows.flatMap(row=>{const parsed=projectEntrySchema.safeParse({occurredOn:row.occurredOn.toISOString().slice(0,10),category:row.category,title:row.title,description:row.description,isPublic:row.isPublic});return parsed.success?[{id:row.id,...parsed.data}]:[];});}
export async function listPublicProjectHistory(carId:string){try{return serialize(await prisma.carProjectEntry.findMany({where:{carId,isPublic:true},select:selection,orderBy:[{occurredOn:"desc"},{createdAt:"desc"},{id:"asc"}],take:100}));}catch{return [];}}
export async function listOwnerProjectHistory(carId:string,ownerId:string){try{return {ready:true,entries:serialize(await prisma.carProjectEntry.findMany({where:{carId,car:{ownerId}},select:selection,orderBy:[{occurredOn:"desc"},{createdAt:"desc"},{id:"asc"}],take:100}))};}catch{return {ready:false,entries:[]};}}
