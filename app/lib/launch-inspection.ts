import "server-only";
import {prisma} from "@/app/lib/prisma";
import {privateLaunchTables,type PrivateTableAudit} from "@/app/lib/launch-readiness";
export async function inspectPrivateTables():Promise<PrivateTableAudit[]|null>{
 try{
 const rows=await prisma.$queryRaw<PrivateTableAudit[]>`
 SELECT wanted.name, c.oid IS NOT NULL AS "exists", COALESCE(c.relrowsecurity,false) AS rls,
 COALESCE(has_table_privilege('anon',c.oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER') OR
 has_table_privilege('authenticated',c.oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER'),false) AS "publicAccess"
 FROM unnest(${[...privateLaunchTables]}::text[]) AS wanted(name)
 LEFT JOIN pg_namespace n ON n.nspname='public'
 LEFT JOIN pg_class c ON c.relnamespace=n.oid AND c.relname=wanted.name AND c.relkind IN ('r','p')
 ORDER BY wanted.name`;
 return rows.length===privateLaunchTables.length?rows:null;
 }catch{return null;}
}
export async function countUnfinishedMigrations(){try{const rows=await prisma.$queryRaw<{count:number}[]>`SELECT count(*)::int AS count FROM public._prisma_migrations WHERE finished_at IS NULL AND rolled_back_at IS NULL`;return rows[0]?.count??null;}catch{return null;}}
export function protectedTable(tables:PrivateTableAudit[]|null,name:string){return Boolean(tables?.some(t=>t.name===name&&t.exists&&t.rls&&!t.publicAccess));}

export async function listAppliedMigrationNames(){
 try{const rows=await prisma.$queryRaw<{name:string}[]>`SELECT DISTINCT migration_name AS name FROM public._prisma_migrations WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL`;return rows.map(r=>r.name);}catch{return null;}
}
