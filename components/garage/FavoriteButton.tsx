"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import TramasssoIcon from "@/components/ui/TramasssoIcon";
export default function FavoriteButton({carId,initialSaved,signedIn,refresh=false}:{carId:string;initialSaved:boolean;signedIn:boolean;refresh?:boolean}){
 const router=useRouter();
 const [saved,setSaved]=useState(initialSaved),[busy,setBusy]=useState(false),[error,setError]=useState("");
 if(!signedIn)return <Link className="trm-action-secondary" href={"/login?next="+encodeURIComponent("/garage/"+carId)}><TramasssoIcon name="heart" size="sm" frame={false}/> Guardar en favoritos</Link>;
 async function toggle(){setBusy(true);setError("");try{const r=await fetch("/api/garage/"+encodeURIComponent(carId)+"/favorite",{method:saved?"DELETE":"POST"});const data=await r.json();if(!r.ok||typeof data.saved!=="boolean")throw Error(data.error||"No se pudo guardar.");setSaved(data.saved);if(refresh)router.refresh();}catch(e){setError(e instanceof Error?e.message:"No se pudo guardar.");}finally{setBusy(false);}}
 return <div className="min-w-0"><button type="button" aria-pressed={saved} className={saved?"trm-action":"trm-action-secondary"} disabled={busy} onClick={()=>void toggle()}><TramasssoIcon name="heart" size="sm" frame={false}/>{busy?"Actualizando…":saved?"Quitar de favoritos":"Guardar en favoritos"}</button>{error?<p role="status" className="mt-2 text-xs text-orange-300">{error}</p>:null}</div>;
}
