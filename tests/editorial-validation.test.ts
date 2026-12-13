import {test} from "node:test";
import assert from "node:assert/strict";
import {editorialInputSchema,editorialPublicationDate} from "../app/lib/editorial-validation";
const sample={slug:"mi-guia",title:"Una guía del motor",description:"Un resumen informativo y suficientemente largo.",category:"Garage",coverUrl:null,coverAlt:null,seoTitle:null,seoDescription:null,sections:[{heading:"Primera sección",body:"Un párrafo de prueba para validar el contenido."}],related:[],status:"draft",publishedAt:null};
test("validates editorial content and prevents reserved slugs",()=>{assert.equal(editorialInputSchema.safeParse(sample).success,true);assert.equal(editorialInputSchema.safeParse({...sample,slug:"concentraciones-coches-canarias"}).success,false);assert.equal(editorialInputSchema.safeParse({...sample,slug:"../privado"}).success,false);});
test("rejects foreign images and requires alt text",()=>{assert.equal(editorialInputSchema.safeParse({...sample,coverUrl:"https://bad.example/x.jpg"}).success,false);assert.equal(editorialInputSchema.safeParse({...sample,coverUrl:"https://res.cloudinary.com/demo/x.jpg"}).success,false);});
test("drafts never receive a public date",()=>{assert.equal(editorialPublicationDate("draft","2027-01-01T10:00:00Z"),null);const now=new Date("2026-12-13T10:00:00Z");assert.equal(editorialPublicationDate("published",null,now)?.toISOString(),now.toISOString());});
