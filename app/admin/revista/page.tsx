import Link from "next/link";
import { prisma } from "@/app/lib/prisma";
import { isAdminRole } from "@/app/lib/admin-auth";
import { listAdminEditorialEntries } from "@/app/lib/editorial-store";
import { editorialArticles } from "@/app/lib/editorial";
import { getCurrentAdminSession } from "@/app/lib/admin-auth";
import { redirect } from "next/navigation";
import EditorialManager from "@/components/admin/EditorialManager";
export const dynamic="force-dynamic";
export default async function EditorialAdminPage(){const session=await getCurrentAdminSession();if(!session)redirect("/acceso-interno-tramassso?next=/admin/revista");const user=await prisma.user.findUnique({where:{id:session.user.id},select:{role:true}});if(!isAdminRole(user?.role))redirect("/");const result=await listAdminEditorialEntries();return <div className="mx-auto max-w-6xl space-y-6"><header className="trm-surface p-6"><p className="trm-kicker">Administración / Contenido</p><h1 className="font-aeroblade mt-4 text-3xl uppercase">Revista del motor</h1><p className="mt-4 text-sm leading-6 text-zinc-400">Crea artículos, borradores y publicaciones programadas. Los nuevos artículos aparecen en la revista y el sitemap una vez publicados.</p></header>{result.ready?<EditorialManager items={result.items}/>:<p role="status" className="trm-surface p-5 text-amber-300">Gestor no disponible: comprueba que la migración EditorialEntry está aplicada. Las guías originales siguen disponibles.</p>}<section className="trm-surface p-6"><h2 className="text-xl font-bold">Guías originales</h2><p className="mt-2 text-sm text-zinc-400">Estas guías incluidas en código permanecen en modo solo lectura.</p><div className="mt-4 space-y-2">{editorialArticles.map(article=><Link key={article.slug} href={"/revista/"+article.slug} className="block text-orange-300">{article.title}</Link>)}</div></section></div>;}
