import Link from "next/link";
import {redirect} from "next/navigation";
import {getCurrentAdminSession,isAdminRole} from "@/app/lib/admin-auth";
import {prisma} from "@/app/lib/prisma";
import {listAdminContent} from "@/app/lib/tramassso-content";
import {sponsorMetricsEnabled} from "@/app/lib/sponsor-metrics-config";
import {sponsorPeriod,sponsorRange,sponsorPlacementNames,sponsorPlacements,type SponsorReportRow} from "@/app/lib/sponsor-metrics";
import SponsorReportExport from "@/components/admin/SponsorReportExport";
export const dynamic="force-dynamic";
export default async function SponsorReport({searchParams}:{searchParams:Promise<{days?:string}>}){
 const session=await getCurrentAdminSession();if(!session)redirect("/acceso-interno-tramassso?next=/admin/patrocinadores");
 const account=await prisma.user.findUnique({where:{id:session.user.id},select:{role:true}});if(!isAdminRole(account?.role))redirect("/");
 const days=sponsorPeriod((await searchParams).days),{start,end}=sponsorRange(new Date(),days);
 const {items:partners,error}=await listAdminContent("partners");
 const metrics=await prisma.sponsorMetricDaily.groupBy({by:["partnerId","placement","kind"],where:{day:{gte:start,lte:end}},_sum:{count:true}}).catch(()=>null);
 const rows:SponsorReportRow[]=[];
 if(metrics&&!error){
 for(const partner of partners){for(const placement of sponsorPlacements){
 const matches=metrics.filter(m=>m.partnerId===partner.id&&m.placement===placement);
 const sum=(kind:string)=>matches.find(m=>m.kind===kind)?._sum.count??0;
 rows.push({partnerId:partner.id,name:partner.name,placement:sponsorPlacementNames[placement],impressions:sum("impression"),website:sum("website"),instagram:sum("instagram")});
 }}}
 const totals=rows.reduce((a,r)=>({impressions:a.impressions+r.impressions,website:a.website+r.website,instagram:a.instagram+r.instagram}),{impressions:0,website:0,instagram:0});
 const ready=metrics!==null&&!error;
 const format=(n:number)=>n.toLocaleString("es-ES");
 return <div className="mx-auto max-w-6xl space-y-6"><header className="trm-surface p-5 sm:p-8"><p className="trm-kicker">Administración / Visibilidad comercial</p><h1 className="font-aeroblade mt-4 text-3xl uppercase sm:text-4xl">Impacto de colaboradores.</h1><p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-400">Mide la visibilidad y los clics salientes dentro de Tramassso. No incluye ventas, canjes ni promociones de Bonoa.</p><div className="mt-5 flex flex-wrap gap-2">{[7,30,90].map(d=><Link key={d} aria-current={d===days?"page":undefined} className={d===days?"trm-action":"trm-action-secondary"} href={"/admin/patrocinadores?days="+d}>{d} días</Link>)}{ready?<SponsorReportExport rows={rows} days={days}/>:null}</div><p className="mt-4 text-xs text-zinc-400">{start.toISOString().slice(0,10)} — {end.toISOString().slice(0,10)} · Canarias · {sponsorMetricsEnabled()?"Medición habilitada":"Medición desactivada"}</p></header>
 {!ready?<p role="status" className="trm-surface p-5 text-amber-300">Datos no disponibles. Comprueba el directorio y la migración SponsorMetricDaily.</p>:<><div className="grid gap-3 sm:grid-cols-3">{[["Impresiones visibles",totals.impressions],["Clics a webs",totals.website],["Clics a Instagram",totals.instagram]].map(([label,value])=><div key={label} className="trm-surface p-5"><p className="text-xs uppercase tracking-wider text-zinc-400">{label}</p><p className="mt-3 text-3xl font-bold tabular-nums">{format(Number(value))}</p></div>)}</div>
 <section className="trm-surface p-5 sm:p-7"><h2 className="font-aeroblade text-xl uppercase">Por colaborador.</h2><div className="mt-5 space-y-4">{partners.map(p=>{const group=rows.filter(r=>r.partnerId===p.id);const impressions=group.reduce((a,r)=>a+r.impressions,0),clicks=group.reduce((a,r)=>a+r.website+r.instagram,0);return <details key={p.id} className="rounded-xl border border-white/10 p-4"><summary className="cursor-pointer break-words font-bold">{p.name}<span className="mt-2 block text-sm font-normal text-zinc-400">{format(impressions)} impresiones · {format(clicks)} clics</span></summary><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[380px] text-left text-xs"><thead className="text-zinc-400"><tr><th className="p-2">Sección</th><th className="p-2">Impresiones</th><th className="p-2">Web</th><th className="p-2">Instagram</th></tr></thead><tbody>{group.map(r=><tr key={r.placement} className="border-t border-white/10"><td className="p-2">{r.placement}</td><td className="p-2 tabular-nums">{format(r.impressions)}</td><td className="p-2 tabular-nums">{format(r.website)}</td><td className="p-2 tabular-nums">{format(r.instagram)}</td></tr>)}</tbody></table></div></details>})}{!partners.length?<p className="text-sm text-zinc-400">No hay colaboradores.</p>:null}</div></section></>}
 <p className="text-xs leading-6 text-zinc-400">Impresión: al menos el 50% del bloque visible durante un segundo, una vez por montaje. Clics: acciones sobre enlaces externos, no visitas confirmadas. Métricas aproximadas, no usuarios únicos ni conversiones; pueden faltar eventos o existir tráfico automatizado. No hay datos históricos anteriores a la activación. Los colaboradores eliminados no aparecen en este informe.</p></div>;
}
