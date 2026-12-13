import { z } from "zod";
export const projectCategories={mantenimiento:"Mantenimiento",motor:"Motor y rendimiento",suspension:"Suspensión",ruedas:"Llantas y neumáticos",estetica:"Estética exterior",interior:"Interior",electronica:"Electrónica",otros:"Otros"} as const;
export type ProjectCategory=keyof typeof projectCategories;
const keys=Object.keys(projectCategories) as [ProjectCategory,...ProjectCategory[]];
export function validProjectDate(value:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||value<"1900-01-01"||value>"2100-12-31")return false;const date=new Date(value+"T00:00:00Z");return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===value;}
export const projectEntrySchema=z.object({occurredOn:z.string().refine(validProjectDate,"Fecha inválida."),category:z.enum(keys),title:z.string().trim().min(3).max(100),description:z.string().trim().min(5).max(2000),isPublic:z.boolean().default(false)}).strict();
export const updateProjectEntrySchema=projectEntrySchema.extend({entryId:z.string().uuid()}).strict();
export const deleteProjectEntrySchema=z.object({entryId:z.string().uuid()}).strict();
export type ProjectInput=z.infer<typeof projectEntrySchema>;
export type ProjectEntry=ProjectInput&{id:string};
export function projectDatabaseData(input:ProjectInput){return {...input,occurredOn:new Date(input.occurredOn+"T00:00:00Z")};}
export function projectDateLabel(value:string){return new Intl.DateTimeFormat("es-ES",{dateStyle:"long",timeZone:"UTC"}).format(new Date(value+"T00:00:00Z"));}
export function projectCategoryLabel(value:string){return Object.prototype.hasOwnProperty.call(projectCategories,value)?projectCategories[value as ProjectCategory]:projectCategories.otros;}
