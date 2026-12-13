import {z} from "zod";
export function allowedPushEndpoint(raw:string){
 try{
 const u=new URL(raw);
 const host=u.hostname;
 const approved=host==="fcm.googleapis.com"||host==="updates.push.services.mozilla.com"||host==="web.push.apple.com"||host.endsWith(".push.apple.com");
 return approved&&u.protocol==="https:"&&!u.port&&!u.username&&!u.password&&!u.hash&&u.pathname.length>8&&u.toString()===raw;
 }catch{return false;}
}
const encoded=(bytes:number)=>z.string().regex(/^[A-Za-z0-9_-]+$/).refine(v=>{const b=Buffer.from(v,"base64url");return b.length===bytes&&b.toString("base64url")===v;});
const endpoint=z.string().max(2048).refine(allowedPushEndpoint,"Proveedor de notificaciones no compatible.");
export const pushRequestSchema=z.discriminatedUnion("action",[
 z.object({action:z.literal("subscribe"),endpoint,p256dh:encoded(65).refine(v=>Buffer.from(v,"base64url")[0]===4),auth:encoded(16)}).strict(),
 z.object({action:z.literal("unsubscribe"),endpoint}).strict(),
 z.object({action:z.literal("test"),endpoint}).strict(),
]);
