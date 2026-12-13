import {redirect} from "next/navigation";
import {getCurrentAdminSession,isAdminRole} from "@/app/lib/admin-auth";
import {prisma} from "@/app/lib/prisma";
import {listAdminBenefits} from "@/app/lib/member-benefits-store";
import {listPublicPartners} from "@/app/lib/tramassso-content";
import BenefitManager from "@/components/admin/BenefitManager";
export const dynamic="force-dynamic";
export default async function AdminBenefitsPage(){const session=await getCurrentAdminSession();if(!session)redirect("/acceso-interno-tramassso?next=/admin/beneficios");const user=await prisma.user.findUnique({where:{id:session.user.id},select:{role:true}});if(!isAdminRole(user?.role))redirect("/");
 const [result,{partners,error}]=await Promise.all([listAdminBenefits(),listPublicPartners()]);return <div className="mx-auto max-w-6xl space-y-6"><header className="trm-surface p-6"><p className="trm-kicker">Administración / Colaboradores</p><h1 className="trm-display mt-3 text-3xl uppercase">Beneficios de socios.</h1><p className="mt-4 text-sm text-zinc-400">Crea ventajas pactadas con colaboradores. Los códigos son compartidos, no cupones de un solo uso. Las ofertas se ocultan automáticamente fuera de su vigencia.</p></header>{result.ready&&!error?<BenefitManager items={result.items} partners={partners.map(({id,name})=>({id,name}))}/>:<p className="trm-surface p-5 text-amber-300">El gestor no está disponible. Comprueba la migración y el catálogo de colaboradores.</p>}</div>;}
