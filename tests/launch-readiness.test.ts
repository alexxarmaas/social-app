import test from "node:test";
import assert from "node:assert/strict";
import { evaluateLaunch, type LaunchSignals } from "../app/lib/launch-readiness";

const green: LaunchSignals = {
  hasPrismaHistory: true, hasAccountToken: true, hasRateLimit: true,
  hasCarPhoto: true, hasPostReport: true, hasTicketColumn: true, hasCommentModeration: true,
  anonReadsUsers: false, anonDeletesUsers: false, authenticatedEditsCars: false,
  registrationEnabled: true, verificationEnabled: true, securityEnabled: true,
  ticketingEnabled: true, socialEnabled: true, galleryEnabled: true,
};

test("insecure data roles block release", () => {
  assert.deepEqual(evaluateLaunch({ ...green, anonDeletesUsers: true }).filter(f => f.severity === "blocker").map(f => f.id), ["data-access"]);
});
test("missing migrations block release", () => {
  const result = evaluateLaunch({ ...green, hasPrismaHistory: false, hasTicketColumn: false, hasCommentModeration: false });
  assert.equal(result.some(f => f.id === "prisma-history"), true);
  assert.equal(result.some(f => f.id === "tickets-schema"), true);
  assert.equal(result.some(f => f.id === "comments-schema"), true);
});
test("disabled optional features are warnings", () => {
  const result = evaluateLaunch({ ...green, galleryEnabled: false });
  assert.equal(result.some(f => f.severity === "blocker"), false);
  assert.equal(result.some(f => f.id === "community-off"), true);
});
test("all green returns no automatic findings", () => {
  assert.deepEqual(evaluateLaunch(green), []);
});

import {evaluateExtendedLaunch,type ExtendedLaunchSignals} from "../app/lib/launch-readiness";
const extended:ExtendedLaunchSignals={tables:[{name:"PushSubscription",exists:true,rls:true,publicAccess:false},{name:"SponsorMetricDaily",exists:false,rls:false,publicAccess:false}],registrationFlag:true,registrationReady:true,pushFlag:false,pushReady:false,sponsorFlag:false,sponsorReady:false,unfinishedMigrations:0,isolatedStaging:false};
test("disabled sponsor metrics are not a release blocker, enabled missing schema is",()=>{assert.equal(evaluateExtendedLaunch(extended).some(f=>f.severity==="blocker"),false);assert.equal(evaluateExtendedLaunch({...extended,sponsorFlag:true}).some(f=>f.id==="missing-SponsorMetricDaily"&&f.severity==="blocker"),true);});
test("private permissions and incomplete migration block release",()=>{const result=evaluateExtendedLaunch({...extended,tables:[{name:"User",exists:true,rls:false,publicAccess:true}],unfinishedMigrations:1});assert.ok(result.some(f=>f.id==="private-User"&&f.severity==="blocker"));assert.ok(result.some(f=>f.id==="migration-failed"&&f.severity==="blocker"));});
test("invalid enabled registration and push are blocking",()=>{const result=evaluateExtendedLaunch({...extended,registrationReady:false,pushFlag:true});assert.ok(result.some(f=>f.id==="registration-config"&&f.severity==="blocker"));assert.ok(result.some(f=>f.id==="push-config"&&f.severity==="blocker"));});

import {migrationInventory,migrationInventoryFindings} from "../app/lib/launch-readiness";
test("release inventory distinguishes missing migration from schema drift",()=>{
 const inventory=migrationInventory([{name:"EditorialEntry",exists:true,rls:true,publicAccess:false},{name:"CarFavorite",exists:false,rls:false,publicAccess:false},{name:"SponsorMetricDaily",exists:false,rls:false,publicAccess:false}],["20261213205500_sponsor_metrics"]);
 assert.equal(inventory.find(m=>m.table==="EditorialEntry")?.state,"unrecorded");
 assert.equal(inventory.find(m=>m.table==="CarFavorite")?.state,"pending");
 assert.equal(inventory.find(m=>m.table==="SponsorMetricDaily")?.state,"missing-table");
 const findings=migrationInventoryFindings(inventory,[]);
 assert.equal(findings.find(m=>m.id==="migration-EditorialEntry")?.severity,"blocker");
 assert.equal(findings.find(m=>m.id==="migration-CarFavorite")?.severity,"warning");
 assert.equal(migrationInventoryFindings(inventory,["CarFavorite"]).find(m=>m.id==="migration-CarFavorite")?.severity,"blocker");
});

test("moderation requires both private marketplace migrations", () => {
  const inventory = migrationInventory(
    [
      {name:"MarketplaceInquiry",exists:true,rls:true,publicAccess:false},
      {name:"MarketplaceReport",exists:false,rls:false,publicAccess:false},
    ],
    ["20261213210500_marketplace_pilot"],
  );
  assert.equal(inventory.find(m=>m.table==="MarketplaceInquiry")?.state,"recorded");
  const findings = migrationInventoryFindings(inventory,["MarketplaceInquiry","MarketplaceReport"]);
  assert.equal(findings.find(m=>m.id==="migration-MarketplaceReport")?.severity,"blocker");
});
