"use client";
import {createContext,useContext,useEffect,useState,useTransition} from "react";
import { growthAuthPath } from "@/app/lib/growth";
import Link from "next/link";
import {useRouter} from "next/navigation";

export function Countdown({deadline}:{deadline:number}){
  const [time,setTime]=useState("");
  const router=useRouter();
  useEffect(()=>{
    function tick(){
      const seconds=Math.ceil((deadline-Date.now())/1000);
      if(seconds<=0){
        clearInterval(timer);
        setTime("Nueva semana");
        router.refresh();
        return;
      }
      const clock=[Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60];
      setTime(Math.floor(seconds/86400)+" d "+clock.map(n=>String(n).padStart(2,"0")).join(":"));
    }
    const timer=setInterval(tick,1000);
    tick();
    return ()=>clearInterval(timer);
  },[deadline,router]);
  return <span role="timer" className="font-bold tabular-nums text-orange-300">{time||"Domingo · 23:59 en Canarias"}</span>;
}

type VotingState={pending:boolean;error:string;id:string;cast:(id:string,remove:boolean)=>void};
const Context=createContext<VotingState|null>(null);
export function Ballot({week,children}:{week:string;children:React.ReactNode}){
  const [pending,start]=useTransition();
  const [message,setMessage]=useState({id:"",error:""});
  const router=useRouter();
  function cast(id:string,remove:boolean){
    if(pending)return;
    setMessage({id,error:""});
    start(async()=>{
      try{
        const r=await fetch("/api/garage/"+encodeURIComponent(id)+"/vote",{
          method:remove?"DELETE":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({week})
        });
        if(!r.ok){
          const body=await r.json();
          setMessage({id,error:body.error||"Revisa tu cuenta."});
        }
        router.refresh();
      }catch{setMessage({id,error:"No se pudo confirmar el voto. Recarga la página."})}
    });
  }
  return <Context.Provider value={{pending,cast,...message}}>{children}</Context.Provider>;
}

export function QuickVote({id,count,mine,selected,signedIn,registrationOpen=false}:{id:string;count:number;mine:boolean;selected:string|null;signedIn:boolean;registrationOpen?:boolean}){
  const state=useContext(Context)!;
  const chosen=selected===id;
  return <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 text-sm">
    <span className="text-zinc-300">{count} {count===1?"voto":"votos"}</span>
    {mine?<span className="text-zinc-400">Tu coche</span>:!signedIn?
      <div className="flex flex-wrap gap-2"><Link href={growthAuthPath("login","/garage/"+id+"#votacion","votacion")} className="trm-action-secondary">Entrar para votar</Link>{registrationOpen && <Link href={growthAuthPath("register","/garage/"+id+"#votacion","votacion")} className="trm-action">Registrarme</Link>}</div>:
      <button type="button" aria-pressed={chosen} disabled={state.pending} className={chosen?"trm-action-secondary":"trm-action"}
        onClick={()=>state.cast(id,chosen)}>
        {state.pending&&state.id===id?"Guardando…":chosen?"✓ Retirar voto":selected?"Cambiar mi voto":"Votar"}
      </button>}
    {state.error&&state.id===id&&<p role="alert" className="w-full text-orange-300">{state.error}</p>}
  </div>
}
