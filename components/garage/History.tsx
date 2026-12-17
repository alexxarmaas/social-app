import Link from "next/link";
import {prisma} from "@/app/lib/prisma";
import {pastResults} from "@/app/lib/garage-voting-store";
import {voteWeekLabel} from "@/app/lib/garage-voting";
import {safeCarImage} from "@/app/lib/community";
import CarStory from "./CarStory";

export default async function History(){
  const rows=await pastResults();
  const cars=await prisma.car.findMany({
    where:{id:{in:rows.filter(r=>r.leaders===1).map(r=>r.carId)}},
    select:{id:true,make:true,model:true,year:true,horsepower:true,imageUrl:true,owner:{select:{username:true}}}
  });
  const byId=new Map(cars.map(car=>[car.id,car]));
  return <section id="historial" className="mt-12 scroll-mt-24 border-t border-white/10 pt-8">
    <h2 className="text-xl font-bold">Histórico del coche de la semana</h2>
    {!rows.length&&<p className="mt-3 text-sm text-zinc-400">Aquí aparecerá la primera semana cerrada con votos.</p>}
    {rows.map(r=>{
      const car=byId.get(r.carId);
      return <article key={r.week} className="trm-surface mt-4 flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="min-w-0"><p className="trm-kicker">{voteWeekLabel(r.week)}</p>
          <p className="mt-2 font-bold">{r.leaders>1?"Empate · "+r.leaders+" proyectos":car?
            <Link href={"/garage/"+car.id}>🏆 {car.make} {car.model} · @{car.owner.username}</Link>:"Proyecto retirado"}</p>
          <p className="mt-1 text-sm text-zinc-300">{r.votes} {r.votes===1?"voto":"votos"}{r.leaders>1?" por proyecto":""}</p>
        </div>
        {car&&r.leaders===1&&<CarStory car={{url:"https://www.tramassso.com/garage/"+car.id,make:car.make,model:car.model,year:car.year,horsepower:car.horsepower,photo:safeCarImage(car.imageUrl),username:car.owner.username,voting:false,award:voteWeekLabel(r.week)}}/>}
      </article>
    })}
  </section>
}
