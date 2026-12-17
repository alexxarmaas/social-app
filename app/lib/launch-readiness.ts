export type LaunchSignals = {
  hasPrismaHistory: boolean;
  hasAccountToken: boolean;
  hasRateLimit: boolean;
  hasCarPhoto: boolean;
  hasPostReport: boolean;
  hasTicketColumn: boolean;
  hasCommentModeration: boolean;
  anonReadsUsers: boolean;
  anonDeletesUsers: boolean;
  authenticatedEditsCars: boolean;
  registrationEnabled: boolean;
  verificationEnabled: boolean;
  securityEnabled: boolean;
  ticketingEnabled: boolean;
  socialEnabled: boolean;
  galleryEnabled: boolean;
};

export type LaunchFinding = { id: string; severity: "blocker" | "warning"; detail: string };

export function evaluateLaunch(signals: LaunchSignals): LaunchFinding[] {
  const findings: LaunchFinding[] = [];
  const block = (id: string, detail: string) => findings.push({ id, severity: "blocker", detail });
  const warn = (id: string, detail: string) => findings.push({ id, severity: "warning", detail });

  if (signals.anonReadsUsers || signals.anonDeletesUsers || signals.authenticatedEditsCars)
    block("data-access", "Los roles de Supabase pueden acceder directamente a tablas privadas de Prisma.");
  if (!signals.hasPrismaHistory)
    block("prisma-history", "Falta el historial de migraciones Prisma. Es necesario conciliar el esquema existente.");
  if (!signals.hasAccountToken || !signals.hasRateLimit || !signals.hasCarPhoto || !signals.hasPostReport)
    block("community-schema", "Faltan tablas necesarias para seguridad, galerías o moderación.");
  if (!signals.hasTicketColumn)
    block("tickets-schema", "Falta la migración de entradas y lista de espera.");
  if (!signals.hasCommentModeration)
    block("comments-schema", "Falta la columna de moderación de comentarios en Prisma.");
  if (!signals.securityEnabled || !signals.verificationEnabled || !signals.registrationEnabled)
    warn("registration-off", "El registro y la verificación todavía no están completamente activados.");
  if (!signals.ticketingEnabled)
    warn("tickets-off", "Las entradas y el check-in QR todavía no están activos.");
  if (!signals.socialEnabled || !signals.galleryEnabled)
    warn("community-off", "El feed social o las galerías todavía están desactivados.");
  return findings;
}

export const privateLaunchTables=["User","Car","Post","Comment","Like","Notification","Club","ClubMember","Event","EventAttendee","MarketplaceListing","Store","BusinessProduct","BusinessDaily","ProductFavorite","Follow","Conversation","Message","ClubMessage","EventPhoto","_ConversationParticipants","PushSubscription","Route","Stop","RecceMindStage","AccountToken","CommunityRateLimit","CarPhoto","PostReport","EditorialEntry","CarProjectEntry","SponsorMetricDaily","BonoaSsoCode","MarketplaceInquiry","MarketplaceReport","CarFavorite","CarWeeklyVote","GarageResult"] as const;
export type PrivateTableAudit={name:string;exists:boolean;rls:boolean;publicAccess:boolean};
export type ExtendedLaunchSignals={tables:PrivateTableAudit[]|null;registrationFlag:boolean;registrationReady:boolean;pushFlag:boolean;pushReady:boolean;sponsorFlag:boolean;sponsorReady:boolean;unfinishedMigrations:number|null;isolatedStaging:boolean};
export function evaluateExtendedLaunch(s:ExtendedLaunchSignals):LaunchFinding[]{
 const findings:LaunchFinding[]=[];
 const add=(id:string,severity:LaunchFinding["severity"],detail:string)=>findings.push({id,severity,detail});
 if(!s.tables)add("private-audit","blocker","No se pudo verificar el aislamiento de las tablas privadas.");
 else for(const t of s.tables){
  if(t.exists&&(!t.rls||t.publicAccess))add("private-"+t.name,"blocker","Revisar RLS y privilegios directos de "+t.name+".");
  if(!t.exists&&["EditorialEntry","CarProjectEntry","PushSubscription","SponsorMetricDaily"].includes(t.name))add("missing-"+t.name,t.name==="SponsorMetricDaily"&&!s.sponsorFlag?"warning":"blocker","Falta la tabla "+t.name+".");
 }
 if(s.unfinishedMigrations===null)add("migration-audit","warning","No se pudo comprobar el historial de migraciones pendientes.");
 else if(s.unfinishedMigrations>0)add("migration-failed","blocker","Hay migraciones Prisma iniciadas y no finalizadas.");
 if(s.registrationFlag&&!s.registrationReady)add("registration-config","blocker","Registro habilitado sin toda la configuración de seguridad, verificación y correo.");
 if(!s.pushReady)add("push-config",s.pushFlag?"blocker":"warning",s.pushFlag?"Push habilitado sin claves VAPID válidas o tabla protegida.":"Push aún no habilitado; falta validar el piloto en dispositivos.");
 if(!s.sponsorReady)add("sponsor-config",s.sponsorFlag?"blocker":"warning",s.sponsorFlag?"Medición habilitada sin tabla protegida.":"Medición de patrocinadores desactivada o pendiente de migración.");
 if(!s.isolatedStaging)add("staging","warning","No hay aislamiento de staging demostrado en este entorno. No ejecutar pruebas de escritura en producción.");
 return findings;
}

export const releaseMigrations=[
 {name:"20261217095500_garage_results",table:"GarageResult"},
 {name:"20261213195000_editorial_entries",table:"EditorialEntry"},
 {name:"20261213202500_car_project_history",table:"CarProjectEntry"},
 {name:"20261213205500_sponsor_metrics",table:"SponsorMetricDaily"},
 {name:"20261213210500_marketplace_pilot",table:"MarketplaceInquiry"},
 {name:"20261214081000_car_favorites",table:"CarFavorite"},
 {name:"20261214082500_car_weekly_votes",table:"CarWeeklyVote"},
 {name:"20261214103000_business_catalog",table:"BusinessProduct"},
 {name:"20261215083000_storefront",table:"BusinessDaily"},
 {name:"20261215094500_catalog_choices",table:"ProductFavorite"},
 {name:"20261214084000_marketplace_reports",table:"MarketplaceReport"}
] as const;
export type MigrationInventoryState="recorded"|"pending"|"unrecorded"|"missing-table"|"unknown";
export function migrationInventory(tables:PrivateTableAudit[]|null,applied:string[]|null){
 return releaseMigrations.map(m=>{
 const table=tables?.find(t=>t.name===m.table);
 const state:MigrationInventoryState=!table||!applied?"unknown":applied.includes(m.name)?(table.exists?"recorded":"missing-table"):(table.exists?"unrecorded":"pending");
 return {...m,state};
 });
}
export function migrationInventoryFindings(inventory:ReturnType<typeof migrationInventory>,enabledTables:readonly string[]):LaunchFinding[]{
 return inventory.flatMap((m):LaunchFinding[]=>{
 if(m.state==="recorded")return [];
 const blocker=m.state==="unrecorded"||m.state==="missing-table"||m.state==="unknown"||enabledTables.includes(m.table);
 const detail=m.state==="unrecorded"?"Tabla existente sin migración registrada; comprobar equivalencia del esquema antes de conciliar.":m.state==="missing-table"?"Migración registrada, tabla ausente; investigar divergencia.":m.state==="pending"?"Migración pendiente; no habilitar el módulo hasta aplicarla.":"No se pudo verificar el historial.";
 return [{id:"migration-"+m.table,severity:blocker?"blocker":"warning",detail:m.table+": "+detail}];
 });
}
