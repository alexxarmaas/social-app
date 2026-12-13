import {NextRequest,NextResponse} from "next/server";
import {getCurrentAdminSession,isAdminRole} from "@/app/lib/admin-auth";
import {prisma} from "@/app/lib/prisma";
import {persistentRateLimit} from "@/app/lib/community-security";
import {getPublicPartner} from "@/app/lib/tramassso-content";
import {benefitSchema,benefitUpdateSchema,benefitData} from "@/app/lib/member-benefits";
import {blocksPreviewMutation} from "@/app/lib/staging-guard";
import {revalidatePath} from "next/cache";
const error=(message:string,status:number)=>NextResponse.json({error:message},{status});
async function save(request:NextRequest){
 if(blocksPreviewMutation(request.method,process.env,request.nextUrl.pathname))return error("Vista previa de solo lectura.",503);
 if(request.headers.get("origin")&&request.headers.get("origin")!==request.nextUrl.origin)return error("Origen no permitido.",403);
 const session=await getCurrentAdminSession();if(!session)return error("Acceso denegado.",403);
 try{
 const admin=await prisma.user.findUnique({where:{id:session.user.id},select:{role:true}});if(!isAdminRole(admin?.role))return error("Acceso denegado.",403);
 if(!(await persistentRateLimit("admin-benefit:"+session.user.id,30,60)).allowed)return error("Demasiadas solicitudes.",429);
 const raw=await request.text();if(raw.length>16000)return error("Solicitud demasiado grande.",413);
 let body:unknown;try{body=JSON.parse(raw);}catch{return error("JSON incorrecto.",400);}
 let id:string|undefined;let data;
 if(request.method==="POST"){const p=benefitSchema.safeParse(body);if(!p.success)return error(p.error.issues.map(i=>i.message).join(" "),400);data=p.data;}
 else{const p=benefitUpdateSchema.safeParse(body);if(!p.success)return error(p.error.issues.map(i=>i.message).join(" "),400);id=p.data.id;data=p.data.benefit;}
 if(data.active){const {partner}=await getPublicPartner(data.partnerId);if(!partner)return error("Selecciona un colaborador existente.",400);}
 const saved=id?await prisma.memberBenefit.update({where:{id},data:benefitData(data)}):await prisma.memberBenefit.create({data:benefitData(data)});
 revalidatePath("/beneficios");revalidatePath("/admin/beneficios");revalidatePath("/partners/"+data.partnerId);revalidatePath("/sitemap.xml");
 return NextResponse.json({ok:true,id:saved.id},{status:id?200:201});
 }catch(e){if(e&&typeof e==="object"&&"code" in e&&e.code==="P2025")return error("Beneficio no encontrado.",404);return error("No se pudo guardar el beneficio.",503);}
}
export async function POST(request:NextRequest){return save(request);}
export async function PUT(request:NextRequest){return save(request);}
