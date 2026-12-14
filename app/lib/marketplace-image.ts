import sharp from "sharp";

export const maxPhotoBytes = 4 * 1024 * 1024;

export async function prepareListingPhoto(bytes: Buffer) {
  if (!bytes.length || bytes.length > maxPhotoBytes)
    throw Error("Tamaño incorrecto");
  const image = sharp(bytes, {
    limitInputPixels: 32_000_000,
    failOn: "warning",
  });
  const info = await image.metadata();
  if (
    !["jpeg", "png", "webp", "heif"].includes(info.format ?? "") ||
    (info.format === "heif" && info.compression !== "av1") ||
    (info.pages ?? 1) !== 1
  )
    throw Error("Formato no permitido");
  // Bake orientation into the output and omit EXIF, GPS and other metadata.
  return image
    .rotate()
    .resize(1800, 1800, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 84 })
    .toBuffer();
}
