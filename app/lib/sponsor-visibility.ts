import {z} from "zod";
export const sponsorPlacements=["home","garage","clubs","directory","profile"] as const;
export type SponsorPlacement=typeof sponsorPlacements[number];
export type SponsorDestination="website"|"instagram";
export const sponsorClickSchema=z.object({partnerId:z.string().uuid(),placement:z.enum(sponsorPlacements),destination:z.enum(["website","instagram"])}).strict();
export function sponsorDay(now:Date){const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Atlantic/Canary",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now);const part=(t:string)=>parts.find(p=>p.type===t)?.value;return new Date(part("year")+"-"+part("month")+"-"+part("day")+"T00:00:00Z");}
export function sponsorPeriod(raw:unknown){return raw==="7"?7:raw==="90"?90:30;}
export function sponsorRange(now:Date,days:number){const end=sponsorDay(now);const start=new Date(end);start.setUTCDate(start.getUTCDate()-days+1);return {start,end};}
export const placementNames:Record<SponsorPlacement,string>={home:"Portada",garage:"Garage",clubs:"Clubes",directory:"Directorio",profile:"Ficha de colaborador"};
