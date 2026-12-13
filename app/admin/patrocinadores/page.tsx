import Link from "next/link";
import {redirect} from "next/navigation";
import {getCurrentAdminSession,isAdminRole} from "@/app/lib/admin-auth";
import {prisma} from "@/app/lib/prisma";
import {listPublicPartners} from "@/app/lib/tramassso-content";
import {placementNames,sponsorPeriod,sponsorRange,sponsorPlacements} from "@/app/lib/sponsor-visibility";
export const dynamic="force-dynamic";
export default async function SponsorStatsPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const session=await getCurrentAdminSession();if(!session)redirect("/acceso-interno-tramassso?next=/admin/patrocinadores");
 const user=await prisma.user.findUnique({where:{id:session.user.id},select:{role:true}});if(!isAdminRole(user?.role))redirect("/");
 const days=sponsorPeriod((await searchParams).days),{start,end}=sponsorRange(new Date(),days);
 const {partners,error}=await listPublicPartners();
 const names=new Map(partners.map(p=>[p.id,p.name]));
 const result=await prisma.sponsorClickDaily.groupBy({by:["partnerId","placement","destination"],where:{day:{gte:start,lte:end}},_sum:{clicks:true}}).then(rows=>({rows,ready:true})).catch(()=>({rows:[],ready:false}));
 const totals=new Map<string,{web:number;instagram:number}>();
 const placements=new Map<string,number>();let total=0;
 for(const row of result.rows){const n=row._sum.clicks??0;total+=n;const existing=totals.get(row.partnerId)??{web:0,instagram:0};if(row.destination==="website")existing.web+=n;else existing.instagram+=n;totals.set(row.partnerId,existing);placements.set(row.placement,(placements.get(row.placement)??0)+n);}
 const ids=[...new Set([...names.keys(),...totals.keys()])];
 return <div className="mx-auto max-w-6xl space-y-6"><header className="trm-surface p-6"><p className="trm-kicker">Tramassso / Visibilidad</p><h1 className="trm-display mt-3 text-3xl uppercase">Estadísticas de colaboradores.</h1><p className="mt-4 max-w-2xl text-sm leading-6 text-zinc-400">Clics de salida registrados desde Tramassso. Son interacciones, no usuarios únicos, impresiones, ventas ni canjes. Sin importar datos de Bonoa.</p><nav aria-label="Periodo" className="mt-5 flex flex-wrap gap-2">{[7,30,90].map(d=><Link key={d} href={"/admin/patrocinadores?days="+d} className={d===days?"trm-action":"trm-action-secondary"}>{d} días</Link>)}</nav></header>
 {!result.ready||error?<p role="alert" className="trm-surface p-5 text-amber-300">Las estadísticas no están disponibles por completo. Comprueba la migración y el catálogo.</p>:null}
 {result.ready?<><section className="grid gap-4 sm:grid-cols-3">{[{label:"Clics registrados",value:total},{label:"Hacia webs",value:[...totals.values()].reduce((a,b)=>a+b.web,0)},{label:"Hacia Instagram",value:[...totals.values()].reduce((a,b)=>a+b.instagram,0)}].map(item=><div key={item.label} className="trm-surface p-5"><p className="trm-kicker">{item.label}</p><p className="mt-3 text-4xl font-black tabular-nums">{item.value}</p></div>)}</section>
 <section className="trm-surface p-5 sm:p-7"><h2 className="trm-display text-xl uppercase">Por ubicación</h2><div className="mt-5 space-y-4">{sponsorPlacements.map(p=>{const value=placements.get(p)??0;return <div key={p}><div className="flex justify-between gap-3 text-sm"><span>{placementNames[p]}</span><span className="tabular-nums">{value}</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-orange-500" style={{width:(total?100*value/total:0)+"%"}}/></div></div>;})}</div></section>
 <section className="trm-surface p-5 sm:p-7"><h2 className="trm-display text-xl uppercase">Por colaborador</h2><div className="mt-5 overflow-x-auto"><table className="w-full min-w-[400px] text-left text-sm"><thead className="text-xs uppercase text-zinc-400"><tr><th className="p-3">Nombre</th><th className="p-3">Web</th><th className="p-3">Instagram</th><th className="p-3">Total</th></tr></thead><tbody className="divide-y divide-white/10">{ids.sort((a,b)=>((totals.get(b)?.web??0)+(totals.get(b)?.instagram??0))-((totals.get(a)?.web??0)+(totals.get(a)?.instagram??0))).map(id=>{const t=totals.get(id)??{web:0,instagram:0};return <tr key={id}><td className="p-3">{names.get(id)??"Colaborador retirado"}</td><td className="p-3 tabular-nums">{t.web}</td><td className="p-3 tabular-nums">{t.instagram}</td><td className="p-3 font-bold tabular-nums">{t.web+t.instagram}</td></tr>;})}</tbody></table></div>{!total?<p className="mt-5 text-sm text-zinc-400">Todavía no hay clics registrados en este periodo. No se reconstruyen cifras anteriores a la activación.</p>:null}</section></>:null}
 <p className="text-xs leading-6 text-zinc-500">Periodo en horario de Canarias: {start.toISOString().slice(0,10)} a {end.toISOString().slice(0,10)}. El contador tiene límites antiabuso, pero no garantiza excluir todos los bots ni clics repetidos.</p></div>;
}
