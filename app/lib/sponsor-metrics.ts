import {z} from "zod";
export const sponsorPlacements=["home","garage","clubs","directory","profile"] as const;
export type SponsorPlacement=typeof sponsorPlacements[number];
export const sponsorKinds=["impression","website","instagram"] as const;
export type SponsorKind=typeof sponsorKinds[number];
export const sponsorEventSchema=z.object({partnerId:z.string().uuid(),placement:z.enum(sponsorPlacements),kind:z.enum(sponsorKinds)}).strict();
export const sponsorPlacementNames:Record<SponsorPlacement,string>={home:"Inicio",garage:"Garage",clubs:"Clubes",directory:"Directorio",profile:"Perfil"};
export function sponsorPeriod(raw:unknown){return raw==="7"?7:raw==="90"?90:30;}
export function sponsorDay(now:Date){const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Atlantic/Canary",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now);const part=(t:string)=>parts.find(p=>p.type===t)?.value;return new Date(part("year")+"-"+part("month")+"-"+part("day")+"T00:00:00Z");}
export function sponsorRange(now:Date,days:number){const end=sponsorDay(now);const start=new Date(end);start.setUTCDate(start.getUTCDate()-days+1);return {start,end};}
export function csvCell(value:string|number){let s=String(value);if(typeof value==="string"&&/^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
export type SponsorReportRow={partnerId:string;name:string;placement:string;impressions:number;website:number;instagram:number};
export function sponsorCsv(rows:SponsorReportRow[]){return "\uFEFF"+[["Colaborador","Ubicación","Impresiones","Clics web","Clics Instagram"],...rows.map(r=>[r.name,r.placement,r.impressions,r.website,r.instagram])].map(row=>row.map(csvCell).join(";")).join("\r\n");}
