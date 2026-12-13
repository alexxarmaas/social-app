import {z} from "zod";
export const benefitSchema=z.object({
 partnerId:z.string().uuid(),
 title:z.string().trim().min(3).max(100),
 description:z.string().trim().min(10).max(500),
 terms:z.string().trim().min(10).max(1500),
 code:z.string().trim().max(80).transform(v=>v||null).nullable(),
 startsAt:z.iso.datetime({offset:true}),
 endsAt:z.iso.datetime({offset:true}),
 active:z.boolean().default(false),
}).strict().refine(v=>Date.parse(v.endsAt)>Date.parse(v.startsAt),{path:["endsAt"],message:"La fecha final debe ser posterior a la inicial."});
export const benefitUpdateSchema=z.object({id:z.string().uuid(),benefit:benefitSchema}).strict();
export type BenefitInput=z.infer<typeof benefitSchema>;
export function benefitData(input:BenefitInput){return {...input,startsAt:new Date(input.startsAt),endsAt:new Date(input.endsAt)};}
export function benefitIsLive(input:{active:boolean;startsAt:string|Date;endsAt:string|Date},now:Date){return input.active&&new Date(input.startsAt)<=now&&new Date(input.endsAt)>now;}
