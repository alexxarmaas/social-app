import { safeInternalPath } from "./safe-redirect";

export const growthSources = ["web", "instagram", "whatsapp", "club", "colaborador", "invitacion", "votacion"] as const;
export type GrowthSource = typeof growthSources[number];

export function growthSource(value: unknown): GrowthSource {
  return typeof value === "string" && (growthSources as readonly string[]).includes(value)
    ? value as GrowthSource : "web";
}

// Email continuation is deliberately limited to public community actions.
// Never carry a token, callback endpoint, arbitrary URL or administrative destination.
export function growthDestination(value: unknown): string {
  if (typeof value !== "string" || value.length > 200) return "/mi-tramassso";
  const path = safeInternalPath(value, "/mi-tramassso");
  if (["/mi-tramassso", "/garage", "/garage/new", "/garage#votar", "/garage/votaciones", "/clubs", "/events"].includes(path)) return path;
  return /^\/garage\/[a-zA-Z0-9_-]{1,80}(?:#votacion)?$/.test(path) ? path : "/mi-tramassso";
}

export function growthAuthPath(kind: "login" | "register" | "verify-email", next: unknown, via: unknown): string {
  const params = new URLSearchParams({ next: growthDestination(next), via: growthSource(via) });
  return "/" + kind + "?" + params.toString();
}

export function campaignUrl(source: GrowthSource): string {
  return "https://www.tramassso.com/empezar?via=" + growthSource(source);
}

export const communityInvite = "¿Te gustan los coches? Únete gratis a Tramassso, comparte tu proyecto, descubre otros coches de Canarias y participa en la votación semanal del Garage.";
