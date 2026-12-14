import {NextRequest,NextResponse} from "next/server";
import {createHash,randomUUID} from "node:crypto";
import {getServerSession} from "next-auth";
import {authOptions} from "@/app/lib/auth";
import {prisma} from "@/app/lib/prisma";
import {marketEnabled} from "@/app/lib/marketplace";
import {persistentRateLimit} from "@/app/lib/community-security";
import {blocksPreviewMutation} from "@/app/lib/staging-guard";
export async function POST(request:NextRequest){
 if(!marketEnabled()||blocksPreviewMutation(request.method,process.env,request.nextUrl.pathname))return NextResponse.json({error:"No disponible."},{status:503});
 if(request.headers.get("origin")!==request.nextUrl.origin)return NextResponse.json({error:"Origen no permitido."},{status:403});
 const session=await getServerSession(authOptions);const userId=session?.user?.id;if(!userId)return NextResponse.json({error:"Inicia sesión."},{status:401});
 const account=await prisma.user.findUnique({where:{id:userId},select:{verificationRequired:true,emailVerifiedAt:true}});if(!account||account.verificationRequired&&!account.emailVerifiedAt)return NextResponse.json({error:"Verifica tu cuenta."},{status:403});
 if(!(await persistentRateLimit("market-photo:"+userId,10,3600)).allowed)return NextResponse.json({error:"Demasiadas subidas."},{status:429});
 const cloudName=process.env.CLOUDINARY_CLOUD_NAME??process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,apiKey=process.env.CLOUDINARY_API_KEY,secret=process.env.CLOUDINARY_API_SECRET,preset=process.env.TRAMASSSO_MARKETPLACE_UPLOAD_PRESET;
 if(!cloudName||!apiKey||!secret||!preset)return NextResponse.json({error:"Subida de fotos aún no configurada."},{status:503});
 const params={overwrite:"false",public_id:"tramassso/marketplace/"+userId+"/"+randomUUID(),timestamp:String(Math.floor(Date.now()/1000)),upload_preset:preset};
 const signature=createHash("sha1").update(Object.entries(params).map(([k,v])=>k+"="+v).join("&")+secret).digest("hex");
 return NextResponse.json({cloudName,apiKey,params,signature},{headers:{"Cache-Control":"no-store"}});
}
