import { test } from "node:test";
import assert from "node:assert/strict";
import { campaignUrl, growthAuthPath, growthDestination, growthSource, growthSources } from "../app/lib/growth";
import { registrationSchema } from "../app/lib/community";

test("campaign links use a fixed, bounded set of channels",()=>{
  for(const via of growthSources) {
    const invite=new URL(campaignUrl(via));
    assert.equal(invite.origin,"https://www.tramassso.com");
    assert.equal(invite.pathname,"/empezar");
    assert.equal(invite.searchParams.get("via"),via);
  }
  for(const bad of ["email@example.com","https://evil.example","a".repeat(90),["instagram"],null]) assert.equal(growthSource(bad),"web");
});

test("registration, verification and login preserve a safe voting or garage destination",()=>{
  for(const destination of ["/garage/new","/garage/abc-123#votacion","/garage#votar","/mi-tramassso"]) {
    for(const kind of ["login","register","verify-email"] as const) {
      const url=new URL(growthAuthPath(kind,destination,"votacion"),"https://www.tramassso.com");
      assert.equal(url.searchParams.get("next"),destination);
      assert.equal(url.searchParams.get("via"),"votacion");
    }
  }
});

test("does not allow email continuation to private administrative or external paths",()=>{
  for(const bad of ["https://evil.example","//evil.example","/\\evil.example","/api/bonoa/sso/start","/admin","/garage/../admin","/garage/new?token=secret","/garage/%2Fsecret",["/garage/new"],"/garage/"+"x".repeat(200)]) {
    assert.equal(growthDestination(bad),"/mi-tramassso",String(bad));
  }
});

test("register accepts campaign continuation without weakening normal consent validation",()=>{
  const base={username:"example",name:"Ejemplo",email:"sample@example.com",password:"long-test-password",consent:true};
  assert.ok(registrationSchema.safeParse({...base,next:"/garage/new",via:"instagram"}).success);
  assert.ok(registrationSchema.safeParse(base).success);
  assert.equal(registrationSchema.safeParse({...base,via:"not-a-channel"}).success,false);
  assert.equal(registrationSchema.safeParse({...base,consent:false,next:"/garage/new",via:"instagram"}).success,false);
});
