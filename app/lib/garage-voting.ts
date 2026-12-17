import {z} from "zod";
import {canaryWeekKey} from "./community-achievements";
export const voteInputSchema=z.object({week:z.string().regex(/^\d{4}-\d{2}-\d{2}$/)}).strict();
export function currentVoteWeek(now=new Date()){const key=canaryWeekKey(now);return {key,date:new Date(key+"T00:00:00Z")};}
export function voterEligible(account:{verificationRequired:boolean;emailVerifiedAt:Date|null}|null){return Boolean(account&&(!account.verificationRequired||account.emailVerifiedAt));}
export function voteWeekLabel(key:string){const start=new Date(key+"T00:00:00Z");const end=new Date(start);end.setUTCDate(end.getUTCDate()+6);const fmt=new Intl.DateTimeFormat("es-ES",{dateStyle:"medium",timeZone:"UTC"});return fmt.format(start)+" — "+fmt.format(end);}

// Monday midnight is 23:00 UTC on Sunday during Canary summer time.
export function voteDeadline(key:string){
  const monday=Date.parse(key+"T00:00:00Z")+7*86400000;
  const summer=monday-3600000;
  return canaryWeekKey(new Date(summer))!==key ? summer : monday;
}

export function competitionRank(rows:{votes:number}[], index:number){
  return 1+rows.findIndex(row=>row.votes===rows[index].votes);
}
