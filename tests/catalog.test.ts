import test from "node:test";
import assert from "node:assert/strict";
import { matches, phoneNumber, summarize } from "../app/lib/catalog";
test("catalog combines island, category, brand, company and search", () => {
  const p = {
      title: "Neumático",
      brand: "ABC",
      description: "Nuevo",
      category: "Ruedas",
      kind: "product",
    },
    s = { name: "Motor", id: "a", island: "Tenerife" };
  const f = {
    isla: s.island,
    categoria: p.category,
    empresa: s.id,
    marca: p.brand,
    tipo: p.kind,
    q: "motor neumatico",
  };
  assert.ok(matches(p, s, f));
  const offers = { ...f, oferta: "1", destacado: "1" };
  assert.ok(matches({ ...p, previousCents: 500, featured: true }, s, offers));
  assert.ok(!matches({ ...p, previousCents: 500 }, s, offers));
  assert.ok(!matches({ ...p, featured: true }, s, offers));
  for (const key of Object.keys(f))
    assert.ok(!matches(p, s, { ...f, [key]: "other" }));
});
test("WhatsApp normalizes local and international numbers", () => {
  assert.equal(phoneNumber("612 345 678"), "34612345678");
  assert.equal(phoneNumber("+34 612345678"), "34612345678");
  assert.equal(phoneNumber(null), "");
  assert.equal(phoneNumber("123"), "");
});
test("daily ranking fills gaps and ignores days outside range", () => {
  const start = new Date("2026-12-01");
  const r = summarize(
    [0, 2, 3].map((i) => ({
      day: new Date(start.getTime() + 86400000 * i),
      subjectId: "a",
      views: 2,
      contacts: 1,
    })),
    start,
    3,
  );
  assert.deepEqual(
    r.daily.map((d) => d.views),
    [2, 0, 2],
  );
  assert.equal(r.ranking[0].contacts, 2);
});
