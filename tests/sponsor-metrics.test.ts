import { test } from "node:test";
import assert from "node:assert/strict";
import {
  sponsorEventSchema,
  sponsorRange,
  sponsorPeriod,
  csvCell,
  sponsorCsv,
} from "../app/lib/sponsor-metrics";
test("strict event payload", () => {
  const event = {
    partnerId: "4c300fbd-bfaa-4a2a-a119-175a40409cd7",
    placement: "home",
    kind: "impression",
  };
  assert.equal(sponsorEventSchema.safeParse(event).success, true);
  assert.equal(
    sponsorEventSchema.safeParse({ ...event, userId: "x" }).success,
    false,
  );
  assert.equal(
    sponsorEventSchema.safeParse({ ...event, kind: "sale" }).success,
    false,
  );
});
test("Canary date boundaries and report range", () => {
  const r = sponsorRange(new Date("2026-07-05T23:30:00Z"), 7);
  assert.equal(r.end.toISOString().slice(0, 10), "2026-07-06");
  assert.equal(r.start.toISOString().slice(0, 10), "2026-06-30");
  assert.equal(sponsorPeriod("999"), 30);
});
test("CSV escaping and formula safety", () => {
  assert.equal(csvCell("=1+1"), '"\'=1+1"');
  assert.equal(csvCell('a"b'), '"a""b"');
  assert.ok(sponsorCsv([]).includes("Impresiones"));
});
import { sponsorWindow } from "../app/lib/sponsor-metrics";
test("daily and rolling periods isolate the correct Canary calendar dates", () => {
  const now = new Date("2026-07-05T23:30:00Z");
  const dates = [
    "2026-07-06",
    "2026-07-05",
    "2026-06-30",
    "2026-06-29",
    "2026-05-01",
  ].map((d) => new Date(d));
  for (const [key, expected] of [
    ["today", [0]],
    ["yesterday", [1]],
    ["7", [0, 1, 2]],
    ["30", [0, 1, 2, 3]],
    ["90", [0, 1, 2, 3, 4]],
  ] as const) {
    const { start, end } = sponsorWindow(now, key);
    assert.deepEqual(
      dates.flatMap((d, i) => (d >= start && d <= end ? [i] : [])),
      expected,
    );
  }
  assert.equal(
    sponsorWindow(new Date("2026-01-01"), "yesterday")
      .start.toISOString()
      .slice(0, 10),
    "2025-12-31",
  );
});
