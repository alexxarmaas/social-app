import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentAdminSession, isAdminRole } from "@/app/lib/admin-auth";
import { prisma } from "@/app/lib/prisma";
import { persistentRateLimit } from "@/app/lib/community-security";
import { editorialInputSchema, editorialPublicationDate } from "@/app/lib/editorial-validation";
import { blocksPreviewMutation } from "@/app/lib/staging-guard";
async function save(request:NextRequest,create:boolean){
  if(blocksPreviewMutation(request.method,process.env,request.nextUrl.pathname))return NextResponse.json({error:"Vista previa de solo lectura."},{status:503});
  const origin=request.headers.get("origin");if(origin&&origin!==request.nextUrl.origin)return NextResponse.json({error:"Origen no permitido."},{status:403});
  const session=await getCurrentAdminSession();if(!session)return NextResponse.json({error:"Acceso denegado."},{status:403});
  try{
    const user=await prisma.user.findUnique({where:{id:session.user.id},select:{role:true}});if(!isAdminRole(user?.role))return NextResponse.json({error:"Acceso denegado."},{status:403});
    const limit=await persistentRateLimit("editorial:"+session.user.id,30,60);if(!limit.allowed)return NextResponse.json({error:"Demasiadas solicitudes o almacenamiento no disponible."},{status:429});
    const parsed=editorialInputSchema.safeParse(await request.json());if(!parsed.success)return NextResponse.json({error:parsed.error.issues.map(issue=>issue.message).join(" ")},{status:400});
    const {slug,publishedAt,...fields}=parsed.data;const data={...fields,publishedAt:editorialPublicationDate(fields.status,publishedAt)};
    if(create)await prisma.editorialEntry.create({data:{slug,...data}});else await prisma.editorialEntry.update({where:{slug},data});
    revalidatePath("/");revalidatePath("/revista");revalidatePath("/revista/"+slug);revalidatePath("/sitemap.xml");revalidatePath("/admin/revista");
    return NextResponse.json({success:true,slug},{status:create?201:200});
  }catch(error){const code=error&&typeof error==="object"&&"code" in error?error.code:null;if(code==="P2002")return NextResponse.json({error:"Ya existe un artículo con ese slug."},{status:409});if(code==="P2025")return NextResponse.json({error:"Artículo no encontrado."},{status:404});console.error("Editorial write failed",code);return NextResponse.json({error:"No se pudo guardar. Comprueba la migración editorial y el estado del servicio."},{status:503});}
}
export async function POST(request:NextRequest){return save(request,true);}
export async function PUT(request:NextRequest){return save(request,false);}
