import { test } from "node:test";
import assert from "node:assert/strict";
import { rankingFilters, matchesRanking } from "../app/lib/garage-ranking";

test("weekly garage filters preserve unknown data only in the general ranking", () => {
  const car = { horsepower: null, owner: { location: "Las Palmas" } };
  assert.ok(matchesRanking(car, rankingFilters({})));
  assert.ok(!matchesRanking(car, rankingFilters({ isla: "gran-canaria" })));
  assert.ok(!matchesRanking(car, rankingFilters({ cv: "1" })));
});
test("power brackets do not overlap and combine with the island", () => {
  for (const [horsepower, band] of [
    [150, "1"],
    [151, "151"],
    [250, "151"],
    [251, "251"],
  ] as const) {
    const car = { horsepower, owner: { location: "Telde" } };
    for (const cv of ["1", "151", "251"])
      assert.equal(
        matchesRanking(car, rankingFilters({ cv, isla: "gran-canaria" })),
        cv === band,
      );
    assert.ok(
      !matchesRanking(car, rankingFilters({ cv: band, isla: "tenerife" })),
    );
  }
});
