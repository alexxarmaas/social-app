import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentAdminSession } from "@/app/lib/admin-auth";
import { prisma } from "@/app/lib/prisma";
import { currentVoteWeek } from "@/app/lib/garage-voting";
import { campaignUrl, type GrowthSource } from "@/app/lib/growth";
import { communityRegistrationReady } from "@/app/lib/community-security";
import { garageVotingEnabled } from "@/app/lib/garage-voting-store";
import CommunityInvite from "@/components/community/CommunityInvite";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title:"Crecimiento", robots:{index:false,follow:false} };

const channels: {name:string;source:GrowthSource;hint:string}[] = [
  {name:"WhatsApp",source:"whatsapp",hint:"Grupos y conversaciones de aficionados al motor."},
  {name:"Instagram",source:"instagram",hint:"Enlace para la bio, historias o publicaciones."},
  {name:"Clubes",source:"club",hint:"Invitaciones a clubes y organizadores de encuentros."},
  {name:"Colaboradores",source:"colaborador",hint:"Enlace para compartir desde comercios colaboradores."},
];

export default async function GrowthPage() {
  if (!await getCurrentAdminSession()) redirect("/");
  const now=new Date();
  const weekAgo=new Date(now.getTime()-7*86400000);
  const monthAgo=new Date(now.getTime()-30*86400000);
  const community = {role:"user"};
  const enabled = {OR:[{verificationRequired:false},{emailVerifiedAt:{not:null}}]};
  const [accounts,active,owners,newWeek,newMonth,activeMonth,ownersMonth,cars,newCars,voteCount,clubs]=await Promise.all([
    prisma.user.count({where:community}),
    prisma.user.count({where:{...community,...enabled}}),
    prisma.user.count({where:{...community,...enabled,cars:{some:{}}}}),
    prisma.user.count({where:{...community,createdAt:{gte:weekAgo}}}),
    prisma.user.count({where:{...community,createdAt:{gte:monthAgo}}}),
    prisma.user.count({where:{...community,...enabled,createdAt:{gte:monthAgo}}}),
    prisma.user.count({where:{...community,...enabled,createdAt:{gte:monthAgo},cars:{some:{}}}}),
    prisma.car.count(),
    prisma.car.count({where:{createdAt:{gte:weekAgo}}}),
    garageVotingEnabled()?prisma.carWeeklyVote.count({where:{weekStart:currentVoteWeek(now).date}}):Promise.resolve(null),
    prisma.club.count(),
  ]);
  const sources = await prisma.$queryRaw<Array<{channel:string; total:number; enabled:number; owners:number}>>`
    WITH cohort AS (
      SELECT coalesce("acquisitionSource", 'Sin atribución') AS channel,
        (NOT "verificationRequired" OR "emailVerifiedAt" IS NOT NULL) AS active,
        EXISTS(SELECT 1 FROM "Car" c WHERE c."ownerId" = u.id) AS owner
      FROM "User" u WHERE role = 'user' AND "createdAt" >= ${monthAgo}
    )
    SELECT channel, count(*)::int AS total, (count(*) FILTER (WHERE active))::int AS enabled,
      (count(*) FILTER (WHERE active AND owner))::int AS owners
    FROM cohort GROUP BY channel ORDER BY total DESC, channel
  `;
  const pct=(n:number,d:number)=>d?Math.round(n/d*100)+"%":"—";
  const stats=[
    {label:"Cuentas de usuario",value:accounts,detail:active+" con acceso habilitado"},
    {label:"Altas · últimos 7 días",value:newWeek,detail:newMonth+" en los últimos 30 días"},
    {label:"Coches publicados",value:cars,detail:newCars+" nuevos en los últimos 7 días"},
    {label:"Votos · semana actual",value:voteCount??"—",detail:voteCount===null?"Votación desactivada":"Semana natural en Canarias"},
    {label:"Clubes",value:clubs,detail:"Clubes registrados"},
  ];
  return <main className="max-w-6xl space-y-8">
    <header className="space-y-2"><p className="text-xs font-bold uppercase tracking-wider text-orange-400">Tramassso / Comunidad</p><h1 className="font-sans text-3xl font-black tracking-tight sm:text-4xl">Crecimiento</h1><p className="text-sm leading-6 text-zinc-400">Datos de las cuentas y proyectos actuales. Comparte las campañas y revisa cómo evoluciona la comunidad.</p></header>
    {!communityRegistrationReady()&&<p role="status" className="rounded-xl border border-orange-500/30 p-4 text-sm text-orange-300">El registro público está cerrado o el correo no está configurado. No difundas una campaña de altas hasta resolverlo.</p>}
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{stats.map(s=><article key={s.label} className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.03] p-5"><p className="text-sm text-zinc-400">{s.label}</p><p className="mt-2 text-3xl font-black tabular-nums">{s.value}</p><p className="mt-2 text-xs text-zinc-400">{s.detail}</p></article>)}</section>
    <section className="rounded-2xl border border-white/10 p-5 sm:p-7">
      <h2 className="font-sans text-xl font-bold">Activación de altas recientes</h2>
      <p className="mt-2 text-sm text-zinc-400">Cuentas con rol de usuario creadas en los últimos 30 días. Los permisos administrativos se excluyen.</p>
      <div className="mt-5 space-y-4">{[{label:"Registros",value:newMonth},{label:"Con acceso habilitado",value:activeMonth},{label:"Con al menos un coche",value:ownersMonth}].map(s=><div key={s.label} className="space-y-2"><div className="flex flex-wrap justify-between gap-2 text-sm"><span>{s.label}</span><strong className="tabular-nums">{s.value} · {pct(s.value,newMonth)}</strong></div><div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-orange-500" style={{width:newMonth?s.value/newMonth*100+"%":"0%"}}/></div></div>)}</div>
      <p className="mt-5 text-xs leading-5 text-zinc-400">Pendientes de habilitar el acceso en total: {accounts-active}. Usuarios habilitados con coche: {owners} de {active} ({pct(owners,active)}).</p>
    </section>
    <section className="space-y-4">
      <h2 className="font-sans text-xl font-bold">Canal de registro · 30 días</h2>
      <p className="text-sm text-zinc-400">Canal indicado al registrarse. Las altas anteriores quedan sin atribución. Web incluye registros sin enlace de campaña.</p>
      <div className="overflow-x-auto"><table className="w-full text-left text-sm tabular-nums">
        <thead><tr>{["Canal","Altas","Habilitadas","Con coche"].map(label => <th key={label} className="p-2">{label}</th>)}</tr></thead>
        <tbody>{sources.map(row => <tr key={row.channel} className="border-t border-white/10">
          <th className="p-2 capitalize">{row.channel}</th><td className="p-2">{row.total}</td>
          <td className="p-2">{row.enabled}</td><td className="p-2">{row.owners}</td>
        </tr>)}</tbody>
      </table></div>
      {!sources.length && <p>Sin registros en este periodo.</p>}
    </section>
    <section className="space-y-4"><h2 className="font-sans text-xl font-bold">Enlaces de campaña</h2><p className="text-sm leading-6 text-zinc-400">Los eventos de visita y registro enviado incluyen el canal en Vercel Analytics. Son eventos de actividad, sin atribución individual ni garantía de alta verificada.</p>
      <div className="grid gap-3 md:grid-cols-2">{channels.map(c=><article key={c.source} className="min-w-0 space-y-3 rounded-2xl border border-white/10 p-5"><h3 className="font-bold">{c.name}</h3><p className="text-sm text-zinc-400">{c.hint}</p><a className="block break-all text-xs text-orange-400 underline" href={campaignUrl(c.source)}>{campaignUrl(c.source)}</a><CommunityInvite compact source={c.source}/></article>)}</div>
      <Link href="/garage/votaciones" className="trm-action-secondary">Ver votación semanal</Link>
    </section>
  </main>;
}
