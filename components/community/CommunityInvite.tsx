"use client";
import { useState } from "react";
import { track } from "@vercel/analytics/react";
import { campaignUrl, communityInvite, type GrowthSource } from "@/app/lib/growth";
import TramasssoIcon from "@/components/ui/TramasssoIcon";

export default function CommunityInvite({ source = "invitacion", compact = false }: { source?: GrowthSource; compact?: boolean }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const url = campaignUrl(source);
  const whatsappUrl = campaignUrl(source === "invitacion" ? "whatsapp" : source);
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true); setFailed(false);
      track("Community_Invite_Copy", { source });
    } catch { setFailed(true); }
  }
  return <section className={compact ? "space-y-3" : "trm-surface mt-8 p-5 sm:p-7"} aria-label="Invitar amigos">
    {!compact && <div className="mb-4"><h2 className="trm-card-title text-xl">Invita a tu gente</h2><p className="mt-2 text-sm leading-6 text-zinc-400">¿Tienes amigos con proyectos? Comparte la comunidad y anima a que suban su coche.</p></div>}
    <div className="flex flex-wrap gap-2">
      <a className="trm-action" href={"https://wa.me/?text="+encodeURIComponent(communityInvite+"\n"+whatsappUrl)} target="_blank" rel="noopener noreferrer" onClick={()=>track("Community_Invite_WhatsApp",{source})}>Compartir por WhatsApp <TramasssoIcon name="arrow" frame={false} size="sm" /></a>
      <button type="button" className="trm-action-secondary" onClick={()=>void copy()}>{copied?"Enlace copiado":"Copiar enlace"}</button>
    </div>
    {failed && <input readOnly aria-label="Enlace de invitación" className="w-full rounded-lg border border-white/15 bg-black p-2 text-sm" value={url} onFocus={e=>e.currentTarget.select()} />}
    <span role="status" className="sr-only">{copied?"Enlace copiado":""}</span>
  </section>;
}
