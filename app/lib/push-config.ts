import "server-only";
import {createECDH} from "node:crypto";
export function pushConfig(){
 if(process.env.TRAMASSSO_PUSH_ENABLED!=="true")return null;
 const publicKey=process.env.TRAMASSSO_VAPID_PUBLIC_KEY?.trim()||"";
 const privateKey=process.env.TRAMASSSO_VAPID_PRIVATE_KEY?.trim()||"";
 const subject=process.env.TRAMASSSO_VAPID_SUBJECT?.trim()||"";
 if(!/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(subject))return null;
 if(!/^[A-Za-z0-9_-]{87}$/.test(publicKey)||!/^[A-Za-z0-9_-]{43}$/.test(privateKey))return null;
 try{const ecdh=createECDH("prime256v1");ecdh.setPrivateKey(Buffer.from(privateKey,"base64url"));if(ecdh.getPublicKey().toString("base64url")!==publicKey)return null;return {publicKey,privateKey,subject};}catch{return null;}
}
