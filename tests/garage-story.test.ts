import { test } from "node:test";
import assert from "node:assert/strict";
import { fitPhoto } from "../components/garage/story";

test("share cards center the whole photo at its original aspect ratio", () => {
  for (const [w, h] of [
    [400, 900],
    [1200, 400],
    [700, 700],
    [4032, 3024],
  ]) {
    for (const [width, height] of [
      [1080, 678],
      [648, 480],
    ]) {
      const rect = fitPhoto(w, h, width, height);
      assert.ok(Math.abs(rect.w / rect.h - w / h) < 1e-8);
      assert.ok(rect.x >= -1e-8 && rect.y >= -1e-8);
      assert.equal(2 * rect.x + rect.w, width);
      assert.equal(2 * rect.y + rect.h, height);
    }
  }
});
