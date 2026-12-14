import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { createHash, randomUUID } from "node:crypto";
import { marketPhoto } from "./marketplace";
import { validBusinessImage } from "./business";
import {
  prepareListingPhoto,
  maxPhotoBytes,
} from "@/app/lib/marketplace-image";
export async function signedImage(
  request: NextRequest,
  userId: string,
  area: "business" | "marketplace",
) {
  const cloudName =
      process.env.CLOUDINARY_CLOUD_NAME ??
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    apiKey = process.env.CLOUDINARY_API_KEY,
    secret = process.env.CLOUDINARY_API_SECRET,
    preset =
      area === "marketplace" && process.env.TRAMASSSO_MARKETPLACE_UPLOAD_PRESET;
  if (!cloudName || !/^[a-zA-Z0-9_-]+$/.test(cloudName) || !apiKey || !secret)
    return NextResponse.json(
      { error: "Subida de fotos aún no configurada." },
      { status: 503 },
    );
  const size = Number(request.headers.get("content-length"));
  if (!size || size > maxPhotoBytes)
    return NextResponse.json(
      { error: "Selecciona una imagen de hasta 4 MB." },
      { status: 413 },
    );
  let photo: Buffer;
  try {
    photo = await prepareListingPhoto(Buffer.from(await request.arrayBuffer()));
  } catch {
    return NextResponse.json(
      {
        error:
          "Usa una imagen fija JPEG, PNG, WebP o AVIF de hasta 32 megapíxeles.",
      },
      { status: 400 },
    );
  }
  const params = {
    overwrite: "false",
    public_id: "tramassso/" + area + "/" + userId + "/" + randomUUID(),
    timestamp: String(Math.floor(Date.now() / 1000)),
    ...(preset ? { upload_preset: preset } : {}),
  };
  const signature = createHash("sha256")
    .update(
      Object.entries(params)
        .map(([k, v]) => k + "=" + v)
        .join("&") + secret,
    )
    .digest("hex");
  const data = new FormData();
  data.set(
    "file",
    new Blob([new Uint8Array(photo)], { type: "image/webp" }),
    "anuncio.webp",
  );
  for (const [key, value] of Object.entries({
    ...params,
    api_key: apiKey,
    signature,
  }))
    data.set(key, value);
  try {
    const response = await fetch(
      "https://api.cloudinary.com/v1_1/" + cloudName + "/image/upload",
      {
        method: "POST",
        body: data,
        redirect: "error",
        signal: AbortSignal.timeout(20000),
      },
    );
    if (response.ok) {
      const result = await response.json();
      if (
        result.public_id === params.public_id &&
        typeof result.secure_url === "string" &&
        result.secure_url &&
        (area === "business"
          ? validBusinessImage(result.secure_url, userId, cloudName)
          : marketPhoto(result.secure_url, cloudName, userId))
      )
        return NextResponse.json(
          { url: result.secure_url },
          { headers: { "Cache-Control": "no-store" } },
        );
    }
  } catch {}
  return NextResponse.json(
    {
      error:
        "No se pudo guardar la foto. Puedes publicar sin ella o volver a intentarlo.",
    },
    { status: 502 },
  );
}
