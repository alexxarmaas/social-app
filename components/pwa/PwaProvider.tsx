"use client";
import {createContext,useContext,useEffect,useState,type ReactNode} from "react";
type InstallEvent=Event&{prompt:()=>Promise<unknown>;userChoice:Promise<{outcome:"accepted"|"dismissed"}>};
type State={enabled:boolean;prompt:InstallEvent|null;installed:boolean;install:()=>Promise<void>};
const Context=createContext<State>({enabled:false,prompt:null,installed:false,install:async()=>{}});
export function usePwa(){return useContext(Context);}
export default function PwaProvider({enabled,children}:{enabled:boolean;children:ReactNode}){
 const [prompt,setPrompt]=useState<InstallEvent|null>(null);const [installed,setInstalled]=useState(false);
 useEffect(()=>{
  if(!enabled)return;
  function onPrompt(event:Event){event.preventDefault();setPrompt(event as InstallEvent);}
  function onInstalled(){setInstalled(true);setPrompt(null);}
  window.addEventListener("beforeinstallprompt",onPrompt);window.addEventListener("appinstalled",onInstalled);
  if("serviceWorker" in navigator && window.isSecureContext && window.location.hostname==="www.tramassso.com")navigator.serviceWorker.register("/sw.js",{scope:"/",updateViaCache:"none"}).catch(error=>console.warn("PWA registration unavailable",error instanceof Error?error.name:"unknown"));
  return ()=>{window.removeEventListener("beforeinstallprompt",onPrompt);window.removeEventListener("appinstalled",onInstalled);};
 },[enabled]);
 async function install(){if(!enabled||!prompt)return;try{await prompt.prompt();const choice=await prompt.userChoice;if(choice.outcome==="accepted")setInstalled(true);}catch{/* Native prompt not available; browser instructions remain. */}finally{setPrompt(null);}}
 return <Context.Provider value={{enabled,prompt,installed,install}}>{children}</Context.Provider>;
}
