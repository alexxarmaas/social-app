import { test } from "node:test";
import assert from "node:assert/strict";
import { groupEventsByMonth, eventRegistrationClosed, publishedAlbums } from "../app/lib/event-discovery";
const event = (id:string,date:string)=>({id,date,title:id,location:"Canarias"});
test("calendar groups and sorts real dates in Canary time",()=>{const groups=groupEventsByMonth([event("b","2027-01-03T10:00:00Z"),event("a","2026-12-30T10:00:00Z"),event("bad","invalid")]);assert.deepEqual(groups.map(g=>g.key),["2026-12","2027-01"]);assert.deepEqual(groups.flatMap(g=>g.events.map(e=>e.id)),["a","b"]);});
test("registration closes on the start date and rejects invalid dates",()=>{const now=Date.parse("2026-12-12T10:00:00Z");assert.equal(eventRegistrationClosed("2026-12-12T10:00:00Z",now),true);assert.equal(eventRegistrationClosed("2026-12-12T10:01:00Z",now),false);assert.equal(eventRegistrationClosed("invalid",now),true);});
test("only actual albums are public",()=>{assert.equal(publishedAlbums([{gallery_urls:[]},{gallery_urls:["https://example.test/a.jpg"]}]).length,1);});
