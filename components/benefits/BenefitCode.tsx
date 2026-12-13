"use client";
import {useState} from "react";
import Link from "next/link";
export default function BenefitCode({id}:{id:string}){
 const [busy,setBusy]=useState(false),[code,setCode]=useState<string|null>(null),[message,setMessage]=useState(""),[login,setLogin]=useState(false);
 async function reveal(){setBusy(true);setCode(null);setMessage("");setLogin(false);try{const r=await fetch("/api/benefits/"+id+"/code",{method:"POST"});const data=await r.json();if(r.status===401){setLogin(true);return;}if(!r.ok)throw Error(data.error||"Beneficio no disponible.");setCode(data.code);setMessage(data.message);}catch(e){setMessage(e instanceof Error?e.message:"No se pudo consultar.");}finally{setBusy(false);}}
 return <div className="mt-5 space-y-3"><button type="button" className="trm-action" disabled={busy} onClick={()=>void reveal()}>{busy?"Consultando…":"Consultar ventaja de socio"}</button>{login?<p className="text-sm text-zinc-300"><Link className="text-orange-400 underline" href="/login?next=%2Fbeneficios">Inicia sesión</Link> para consultar el código.</p>:null}{code?<div className="select-all break-all rounded-xl border border-orange-500/30 bg-orange-500/10 p-4 font-mono font-bold text-orange-300">{code}</div>:null}{message?<p role="status" className="text-sm text-zinc-400">{message}</p>:null}</div>;
}
