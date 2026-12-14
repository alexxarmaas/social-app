import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { prepareListingPhoto, maxPhotoBytes } from "../app/lib/marketplace-image";

test("marketplace removes metadata, normalizes orientation and limits dimensions", async () => {
  const input = await sharp({create:{width:2400,height:800,channels:3,background:"red"}})
    .withMetadata({orientation:6}).jpeg().toBuffer();
  const output = await sharp(await prepareListingPhoto(input)).metadata();
  assert.equal(output.format,"webp");
  assert.equal(output.height,1800);
  assert.equal(output.width,600);
  assert.equal(output.exif,undefined);
});

test("marketplace rejects corrupt, oversized and vector uploads", async () => {
  for (const data of [Buffer.from("not an image"),Buffer.alloc(maxPhotoBytes+1),Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"></svg>')])
    await assert.rejects(prepareListingPhoto(data));
});
