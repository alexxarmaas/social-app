import { test } from "node:test";
import assert from "node:assert/strict";
import {
  marketAction,
  marketListingInput,
  marketPhoto,
} from "../app/lib/marketplace";
const listing = {
  title: "Llantas 17 pulgadas",
  description: "Juego de cuatro llantas en buen estado.",
  price: 150,
  category: "wheels",
  condition: "used",
  location: "Gran Canaria",
  imageUrl: "",
  consent: true,
};
test("listing validation rejects invalid price and privileged fields", () => {
  assert.equal(marketListingInput.safeParse(listing).success, true);
  assert.equal(
    marketListingInput.safeParse({ ...listing, price: 0 }).success,
    false,
  );
  assert.equal(
    marketListingInput.safeParse({ ...listing, price: 1.001 }).success,
    false,
  );
  assert.equal(
    marketListingInput.safeParse({ ...listing, status: "active" }).success,
    false,
  );
  assert.equal(
    marketListingInput.safeParse({ ...listing, category: "car" }).success,
    false,
  );
});
test("market photo only accepts own cloud and path", () => {
  const id = "4c300fbd-bfaa-4a2a-a119-175a40409cd7",
    url =
      "https://res.cloudinary.com/demo/image/upload/v123/tramassso/marketplace/" +
      id +
      "/123abc.jpg";
  assert.equal(marketPhoto(url, "demo", id), true);
  assert.equal(marketPhoto(url, "other", id), false);
  assert.equal(marketPhoto(url, "demo", "another"), false);
  assert.equal(marketPhoto(url + "?x=1", "demo", id), false);
});
test("inquiry cannot choose buyer or seller", () => {
  assert.equal(
    marketAction.safeParse({
      action: "inquire",
      id: "4c300fbd-bfaa-4a2a-a119-175a40409cd7",
      message: "Hola, ¿sigue disponible?",
      buyerId: "other",
    }).success,
    false,
  );
});
test("reports require a known reason and never accept identity or resolution fields", () => {
  const id = "4c300fbd-bfaa-4a2a-a119-175a40409cd7";
  const report = { action: "report", id, reason: "fraud" };
  assert.ok(marketAction.safeParse(report).success);
  assert.ok(marketAction.safeParse({ action: "dismiss", id }).success);
  for (const invalid of [
    { reason: "unknown" },
    { reason: undefined },
    { id: "bad" },
    { reporterId: id },
    { resolvedAt: null },
    { message: "private" },
    { action: "dismiss" },
  ]) {
    assert.equal(
      marketAction.safeParse({ ...report, ...invalid }).success,
      false,
    );
  }
});
