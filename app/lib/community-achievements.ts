export type AchievementStats={cars:number;hasBio:boolean;publicChanges:number;clubs:number;publishedPosts:number;socialEnabled:boolean};
export const achievementDefinitions=[
 {id:"first-car",title:"Primera marcha",description:"Publica tu primer coche.",target:1,icon:"garage"},
 {id:"garage-builder",title:"Garaje en crecimiento",description:"Comparte tres vehículos.",target:3,icon:"garage"},
 {id:"profile",title:"Identidad propia",description:"Completa tu biografía pública.",target:1,icon:"profile"},
 {id:"first-change",title:"En evolución",description:"Publica una mejora de tu proyecto.",target:1,icon:"tools"},
 {id:"project-builder",title:"Proyecto en marcha",description:"Publica cinco entradas de evolución.",target:5,icon:"tools"},
 {id:"club-member",title:"Espíritu de equipo",description:"Forma parte de un club aprobado.",target:1,icon:"clubs"},
 {id:"first-post",title:"En conversación",description:"Comparte una publicación aprobada.",target:1,icon:"community"},
] as const;
export function communityAchievements(stats:AchievementStats){
 const values:Record<typeof achievementDefinitions[number]["id"],number>={"first-car":stats.cars,"garage-builder":stats.cars,profile:Number(stats.hasBio),"first-change":stats.publicChanges,"project-builder":stats.publicChanges,"club-member":stats.clubs,"first-post":stats.publishedPosts};
 return achievementDefinitions.filter(a=>a.id!=="first-post"||stats.socialEnabled).map(a=>({...a,current:Math.min(a.target,Math.max(0,values[a.id])),unlocked:values[a.id]>=a.target}));
}
export function canaryWeekKey(date:Date){
 const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Atlantic/Canary",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date);
 const part=(type:string)=>Number(parts.find(p=>p.type===type)?.value);
 const day=new Date(Date.UTC(part("year"),part("month")-1,part("day")));
 day.setUTCDate(day.getUTCDate()-((day.getUTCDay()+6)%7));
 return day.toISOString().slice(0,10);
}
export function weeklySpotlightId(ids:string[],week:string){
 const sorted=[...new Set(ids)].sort();if(!sorted.length)return null;
 const monday=Date.parse(week+"T00:00:00Z");
 if(!Number.isFinite(monday))return null;
 const index=Math.floor(monday/(7*86400000));
 return sorted[((index%sorted.length)+sorted.length)%sorted.length];
}
