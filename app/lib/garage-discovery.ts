export const GARAGE_PAGE_SIZE=24;
export type GarageFilters={q:string;make:string;minYear?:number;maxYear?:number;sort:"recent"|"oldest"|"power";page:number};
function str(value:unknown,max:number){return typeof value==="string"?value.trim().slice(0,max):"";}
function year(value:unknown){const raw=str(value,4);const n=Number(raw);return /^\d{4}$/.test(raw)&&n>=1900&&n<=2030?n:undefined;}
export function parseGarageFilters(input:Record<string,unknown>):GarageFilters{const a=year(input.from),b=year(input.to);const minYear=a!==undefined&&b!==undefined?Math.min(a,b):a;const maxYear=a!==undefined&&b!==undefined?Math.max(a,b):b;const page=Number(str(input.page,8));return {q:str(input.q,60),make:str(input.make,50),minYear,maxYear,sort:input.sort==="oldest"||input.sort==="power"?input.sort:"recent",page:Number.isSafeInteger(page)?Math.max(1,Math.min(page,1000)):1};}
export function garageUrl(f:GarageFilters,page=f.page){const p=new URLSearchParams();if(f.q)p.set("q",f.q);if(f.make)p.set("make",f.make);if(f.minYear)p.set("from",String(f.minYear));if(f.maxYear)p.set("to",String(f.maxYear));if(f.sort!=="recent")p.set("sort",f.sort);if(page>1)p.set("page",String(page));return "/garage"+(p.size?"?"+p.toString():"");}
export function memberProfilePath(username:string){return "/members/"+encodeURIComponent(username);}
