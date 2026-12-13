"use client";
import {useEffect,useState} from "react";
type Action="subscribe"|"unsubscribe"|"test";
function appServerKey(key:string){const value=atob(key.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-key.length%4)%4));return Uint8Array.from(value,c=>c.charCodeAt(0));}
async function registration(){
 if(!("serviceWorker" in navigator)||!("PushManager" in window)||!("Notification" in window))throw Error("Tu navegador no admite notificaciones web.");
 const reg=await navigator.serviceWorker.getRegistration("/");
 if(!reg?.active)throw Error("Abre Tramassso desde su app instalada o recarga la página para activar el servicio.");
 return reg;
}
async function api(data:object){
 const response=await fetch("/api/community/push",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
 const result=await response.json();if(!response.ok)throw Error(result.error||"No se pudo completar.");return result as {ok:boolean;message?:string};
}
export default function PushSettings({publicKey}:{publicKey:string|null}){
 const [supported,setSupported]=useState(false),[local,setLocal]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 useEffect(()=>{let alive=true;registration().then(async reg=>{const sub=await reg.pushManager.getSubscription();if(alive){setSupported(true);setLocal(Boolean(sub));}}).catch(()=>{});return()=>{alive=false;};},[]);
 async function act(action:Action){
 setBusy(true);setMessage("");
 try{
 // The permission prompt starts directly inside the user gesture.
 if(action==="subscribe"){if(!publicKey)throw Error("El servicio todavía no está habilitado.");if(await Notification.requestPermission()!=="granted")throw Error("Permiso no concedido.");}
 const reg=await registration();let sub=await reg.pushManager.getSubscription();
 if(action==="subscribe"){
 let created=false;if(!sub){sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:appServerKey(publicKey!)});created=true;}
 const json=sub.toJSON();try{await api({action,endpoint:sub.endpoint,p256dh:json.keys?.p256dh,auth:json.keys?.auth});}catch(e){if(created)await sub.unsubscribe();throw e;}
 setLocal(true);setMessage("Dispositivo registrado para tu cuenta.");
 }else if(action==="unsubscribe"){
 if(sub){const endpoint=sub.endpoint;await sub.unsubscribe();setLocal(false);try{await api({action,endpoint});}catch{setMessage("Permiso del dispositivo retirado; no se pudo limpiar el registro del servidor.");return;}}
 setLocal(false);setMessage("Notificaciones desactivadas en este dispositivo.");
 }else{
 if(!sub)throw Error("Activa las notificaciones primero.");const result=await api({action,endpoint:sub.endpoint});setMessage(result.message||"Prueba aceptada por el proveedor.");
 }
 }catch(e){setMessage(e instanceof Error?e.message:"No se pudo completar.");}finally{setBusy(false);}
 }
 return <section className="trm-surface mt-8 p-5 sm:p-7" aria-labelledby="push-settings"><p className="trm-kicker">Mi dispositivo</p><h2 id="push-settings" className="trm-display mt-3 text-xl uppercase">Notificaciones móviles.</h2><p className="mt-3 text-sm leading-6 text-zinc-400">Activa voluntariamente los avisos de Tramassso en este navegador. La prueba no incluye nombres, mensajes ni datos del Garage en la pantalla de bloqueo.</p>
 {!publicKey?<p className="mt-4 text-sm text-zinc-400">El envío push todavía está en preparación.</p>:!supported?<p className="mt-4 text-sm text-zinc-400">En iPhone, instala Tramassso en la pantalla de inicio y ábrelo desde allí. En otros dispositivos, usa un navegador compatible y recarga si es necesario.</p>:null}
 <div className="mt-5 flex flex-wrap gap-2">{publicKey&&supported?<button type="button" className="trm-action" disabled={busy} onClick={()=>void act("subscribe")}>{local?"Vincular a mi cuenta":"Activar en este dispositivo"}</button>:null}{local&&publicKey?<button type="button" className="trm-action-secondary" disabled={busy} onClick={()=>void act("test")}>Enviar prueba</button>:null}{local?<button type="button" className="trm-action-secondary" disabled={busy} onClick={()=>void act("unsubscribe")}>Desactivar</button>:null}</div>
 {message?<p role="status" className="mt-4 text-sm text-orange-300">{message}</p>:null}<p className="mt-4 text-xs leading-5 text-zinc-500">El permiso es por dispositivo y se puede retirar desde el navegador. No se envían avisos automáticos en esta fase.</p></section>;
}
