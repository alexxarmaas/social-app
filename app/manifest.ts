import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
 return {id:"/",name:"Tramassso — Comunidad del motor",short_name:"Tramassso",description:"Tu coche, tu historia, tu comunidad. Garage, eventos y cultura del motor en Canarias.",lang:"es",start_url:"/",scope:"/",display:"standalone",background_color:"#08090a",theme_color:"#08090a",orientation:"any",categories:["social","lifestyle","sports"],icons:[{src:"/pwa-icon/192",sizes:"192x192",type:"image/png",purpose:"any"},{src:"/pwa-icon/512",sizes:"512x512",type:"image/png",purpose:"any"},{src:"/pwa-icon/512",sizes:"512x512",type:"image/png",purpose:"maskable"}],shortcuts:[{name:"Garage",url:"/garage"},{name:"Eventos",url:"/events"},{name:"Mi Tramassso",url:"/mi-tramassso"}]};
}
