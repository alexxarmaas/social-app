import { test } from "node:test";
import assert from "node:assert/strict";
import { buildPremiumMetadata, metadataBase } from "../app/lib/seo";
import { editorialArticles } from "../app/lib/editorial";
test("canonical metadata uses the production www host", () => { const metadata = buildPremiumMetadata({title:"Eventos",description:"Motor",path:"/events"}); assert.equal(metadataBase.origin,"https://www.tramassso.com"); assert.equal(metadata.alternates?.canonical,"https://www.tramassso.com/events"); assert.equal(metadata.openGraph?.url,"https://www.tramassso.com/events"); });
test("editorial pages have unique slugs", () => { assert.equal(new Set(editorialArticles.map(item=>item.slug)).size,editorialArticles.length); for(const article of editorialArticles){ assert.match(article.slug,/^[a-z0-9-]+$/); assert.ok(article.sections.length>=3); assert.ok(article.related.every(link=>link.href.startsWith("/"))); } });
