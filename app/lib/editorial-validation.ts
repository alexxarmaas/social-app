import { z } from "zod";
import { editorialArticles } from "./editorial";
const internalLinks = ["/events","/garage","/clubs","/routes","/partners","/empezar","/members","/community","/galerias","/revista"] as const;
export const editorialSectionsSchema = z.array(z.object({heading:z.string().trim().min(3).max(120),body:z.string().trim().min(20).max(12000)})).min(1).max(20);
export const editorialRelatedSchema = z.array(z.object({href:z.enum(internalLinks),label:z.string().trim().min(2).max(100)})).max(8);
const image = z.string().trim().max(2048).refine(value=>{try {const url=new URL(value);return url.protocol==="https:"&&["res.cloudinary.com","images.unsplash.com"].includes(url.hostname);}catch{return false;}}, "La imagen debe ser de Cloudinary o Unsplash.");
const optionalText = (max:number)=>z.string().trim().max(max).transform(v=>v||null).nullable();
export const editorialInputSchema = z.object({slug:z.string().trim().min(3).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).refine(slug=>!editorialArticles.some(article=>article.slug===slug),"Slug reservado para una guía original."),title:z.string().trim().min(5).max(140),description:z.string().trim().min(20).max(300),category:z.string().trim().min(2).max(60),coverUrl:z.union([image,z.literal(""),z.null()]).transform(v=>v||null),coverAlt:optionalText(180),seoTitle:optionalText(80),seoDescription:optionalText(180),sections:editorialSectionsSchema,related:editorialRelatedSchema,status:z.enum(["draft","published"]),publishedAt:z.iso.datetime({offset:true}).nullable()}).superRefine((entry,ctx)=>{if(entry.coverUrl&&!entry.coverAlt)ctx.addIssue({code:"custom",path:["coverAlt"],message:"Añade una descripción alternativa de la imagen."});});
export type EditorialInput = z.infer<typeof editorialInputSchema>;
export function editorialPublicationDate(status:EditorialInput["status"],date:string|null,now=new Date()) {return status==="draft"?null:date?new Date(date):now;}
