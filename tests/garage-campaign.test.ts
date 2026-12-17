import {test} from "node:test";
import assert from "node:assert/strict";
import {voteDeadline,competitionRank} from "../app/lib/garage-voting";

test("voting closes at Monday midnight even across Canary clock changes",()=>{
 for(const [key,iso] of [
   ["2026-03-23","2026-03-29T23:00:00Z"],
   ["2026-10-19","2026-10-26T00:00:00Z"],
   ["2026-12-14","2026-12-21T00:00:00Z"]
 ]) assert.equal(voteDeadline(key),Date.parse(iso));
});
test("shared places never give a tied project a lower position",()=>{
 const rows=[6,6,4,2].map(votes=>({votes}));
 assert.deepEqual(rows.map((_,i)=>competitionRank(rows,i)),[1,1,3,4]);
});
