"use client";
import { QRCodeSVG } from "qrcode.react";
import { useRef,useState } from "react";
import Link from "next/link";
import { memberProfilePath } from "@/app/lib/garage-discovery";
export default function CommunityMemberCard({username}:{username:string}){
 const qr=useRef<SVGSVGElement>(null);const [message,setMessage]=useState("");
 const path=memberProfilePath(username);const url="https://www.tramassso.com"+path;
 async function share(){try{if(navigator.share){await navigator.share({title:"Mi perfil Tramassso",url});}else{await navigator.clipboard.writeText(url);setMessage("Enlace copiado.");}}catch(error){if(!(error instanceof DOMException&&error.name==="AbortError"))setMessage("No se pudo compartir. Puedes abrir el perfil y copiar su enlace.");}}
 function download(){if(!qr.current)return;const svg=new XMLSerializer().serializeToString(qr.current);const objectUrl=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml"}));const a=document.createElement("a");a.href=objectUrl;a.download="tramassso-perfil-qr.svg";a.click();setTimeout(()=>URL.revokeObjectURL(objectUrl),1000);}
 return <section aria-labelledby="trm-member-card" className="mt-10 overflow-hidden rounded-3xl border border-orange-500/35 bg-[linear-gradient(125deg,#181818,#080808)] p-6 sm:p-8">
 <div className="flex flex-wrap items-center justify-between gap-5"><div className="min-w-0 flex-auto basis-64"><p className="trm-kicker">Comunidad / Carnet digital</p><h2 id="trm-member-card" className="trm-display mt-3 text-2xl uppercase sm:text-3xl">Tramassso<span className="text-orange-500">.</span></h2><p className="mt-3 text-lg sm:text-xl font-black">@{username}</p><p className="mt-2 text-sm text-zinc-400">Tu perfil público, siempre a mano.</p></div><div className="mx-auto shrink-0 rounded-2xl bg-white p-3"><QRCodeSVG ref={qr} value={url} size={136} level="M" marginSize={4} title="Código QR de tu perfil público"/></div></div>
 <div className="mt-6 flex flex-wrap gap-3"><button className="trm-action" type="button" onClick={share}>Compartir perfil</button><button type="button" className="trm-action-secondary" onClick={download}>Descargar QR</button><Link className="trm-action-secondary" href={path}>Ver perfil</Link></div>{message?<p role="status" className="mt-3 text-sm text-zinc-300">{message}</p>:null}<p className="mt-5 text-xs leading-5 text-zinc-500">El QR abre tu perfil público. No acredita identidad, acceso a eventos ni descuentos; no contiene correo, matrícula ni credenciales.</p></section>;
}
