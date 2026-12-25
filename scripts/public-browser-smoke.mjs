import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
const require=createRequire(resolve(process.env.PLAYWRIGHT_INSTALL_DIR||".","package.json"));
const {chromium,webkit}=require("playwright");
const base="https://www.tramassso.com";
const routes=["/","/garage","/events","/revista","/partners","/instalar","/catalogo","/members","/clubs","/about","/empezar"];
const failures=[];
async function run(label,browserType,options){
 const browser=await browserType.launch({headless:true});
 const context=await browser.newContext({...options,serviceWorkers:"block",locale:"es-ES"});
 // Never submit forms, send analytics, request permissions or execute a mutation.
 await context.route("**/*",route=>{const r=route.request();const u=new URL(r.url());return ["GET","HEAD"].includes(r.method())&&u.origin===base?route.continue():route.abort();});
 const page=await context.newPage();
 try{
 for(const path of routes){
 try{
 const response=await page.goto(base+path,{waitUntil:"domcontentloaded",timeout:30000});
 assert.equal(response?.status(),200,path+" HTTP");
 await page.locator("h1").first().waitFor({state:"visible"});
 const canonical=await page.locator('link[rel="canonical"]').first().getAttribute("href");
 assert.ok(canonical);assert.equal(new URL(canonical).origin,base);assert.equal(new URL(canonical).pathname,path);
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
 assert.ok(overflow<=4,path+" overflow horizontal: "+overflow+"px");
 console.log("PASS "+label+" "+path);
 }catch(e){failures.push(label+" "+path+" "+e.message);}
 }
 for(const path of ["/garage","/partners"]){
 try{
 await page.goto(base+path,{waitUntil:"domcontentloaded"});
 const form=page.locator('form[action="'+path+'"]');
 await form.locator('input[name="q"]').fill("trm-smoke-no-match-000000");
 await Promise.all([page.waitForURL(u=>u.pathname===path&&u.searchParams.get("q")==="trm-smoke-no-match-000000"),form.locator('button[type="submit"]').click()]);
 assert.match(await page.locator('meta[name="robots"]').getAttribute("content")||"",/noindex/i);
 console.log("PASS "+label+" filter "+path);
 }catch(e){failures.push(label+" filter "+path+" "+e.message);}
 }
 try{await page.goto(base+"/partners");assert.ok(await page.locator('a[href="https://bonoa.tramassso.com/"]').count());console.log("PASS "+label+" Bonoa link");}catch(e){failures.push(label+" Bonoa "+e.message);}
 for(const path of ["/account","/garage/mine","/notifications","/admin/lanzamiento","/admin/crecimiento","/empresa","/empresa/estadisticas","/admin/empresas","/catalogo?guardados=1"]){
 try{await page.goto(base+path,{waitUntil:"domcontentloaded"});await page.waitForURL(u=>u.origin===base&&["/login","/acceso-interno-tramassso"].includes(u.pathname),{timeout:10000});console.log("PASS "+label+" protected "+path);}catch(e){failures.push(label+" protected "+path+" "+e.message);}
 }
 }finally{await context.close();await browser.close();}
}
await run("desktop Chromium",chromium,{viewport:{width:1440,height:900}});
await run("mobile WebKit",webkit,{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
const manifest=await fetch(base+"/manifest.webmanifest",{redirect:"error"});assert.equal(manifest.status,200);const data=await manifest.json();assert.equal(data.display,"standalone");assert.equal(data.start_url,"/");
for(const icon of data.icons||[]){const url=new URL(icon.src,base);assert.equal(url.origin,base);const r=await fetch(url,{redirect:"error"});assert.equal(r.status,200);assert.match(r.headers.get("content-type")||"",/image\//);}
const robots=await fetch(base+"/robots.txt",{redirect:"error"});assert.equal(robots.status,200);assert.match(await robots.text(),/Sitemap:\s*https:\/\/www\.tramassso\.com\/sitemap\.xml/i);
const sitemap=await fetch(base+"/sitemap.xml",{redirect:"error"});assert.equal(sitemap.status,200);const xml=await sitemap.text();const urls=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]));assert.ok(urls.length>5);assert.ok(urls.every(u=>u.origin===base&&!/^\/(admin|api|account|login|notifications)(\/|$)/.test(u.pathname)));
if(failures.length){console.error(failures.join("\n"));process.exitCode=1;}else console.log("PASS public browser smoke and SEO/PWA contracts.");
