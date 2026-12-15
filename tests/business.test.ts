import {test} from "node:test";
import assert from "node:assert/strict";
import {businessAction,validBusinessImage} from "../app/lib/business";
const entry={action:"save",edit:null,kind:"service",title:"Cambio de aceite",price:"29,95",description:"",category:"Taller",brand:"",availability:"order",image:""};
test("catalog prices use cents and distinguish zero from enquiry",()=>{
 for(const [price,cents] of [["29,95",2995],["0",0],["",null]] as const){
 const data=businessAction.parse({...entry,price});
 assert.ok(data.action==="save");assert.equal(data.price,cents);
 }
 for(const change of [{price:"2.001"},{price:"-3"},{storeId:"other"},{visible:true},{ownerId:"other"},{kind:"unknown"}])assert.equal(businessAction.safeParse({...entry,...change}).success,false);
});
test("business photos are scoped to owner and cloud",()=>{
 const a="4c300fbd-bfaa-4a2a-a119-175a40409cd7",url="https://res.cloudinary.com/demo/image/upload/v123/tramassso/business/"+a+"/"+a+".webp";
 assert.ok(validBusinessImage(url,a,"demo"));
 assert.ok(!validBusinessImage(url,"other","demo"));
 assert.ok(!validBusinessImage(url,a,"another"));
 assert.ok(!validBusinessImage(url+"?x=1",a,"demo"));
});

test("offers require an actual reduction in cents", () => {
  for (const previousPrice of ["29.95", "10", "-40", "30.000"]) {
    assert.equal(businessAction.safeParse({...entry, previousPrice}).success, false);
  }
  assert.equal(businessAction.safeParse({...entry, price:"", previousPrice:"50"}).success,false);
  const result = businessAction.parse({...entry, previousPrice:"39,90", featured:true});
  assert.ok(result.action === "save");
  assert.equal(result.previousPrice,3990);
  assert.equal(result.featured,true);
});
