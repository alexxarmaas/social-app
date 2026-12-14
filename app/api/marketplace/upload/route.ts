import { NextRequest, NextResponse } from "next/server";
import { createHash, randomUUID } from "node:crypto";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import {
  prepareListingPhoto,
  maxPhotoBytes,
} from "@/app/lib/marketplace-image";
import { marketEnabled, marketPhoto } from "@/app/lib/marketplace";
import { persistentRateLimit } from "@/app/lib/community-security";
import { blocksPreviewMutation } from "@/app/lib/staging-guard";
export async function POST(request: NextRequest) {
  if (
    !marketEnabled() ||
    blocksPreviewMutation(request.method, process.env, request.nextUrl.pathname)
  )
    return NextResponse.json({ error: "No disponible." }, { status: 503 });
  if (request.headers.get("origin") !== request.nextUrl.origin)
    return NextResponse.json(
      { error: "Origen no permitido." },
      { status: 403 },
    );
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId)
    return NextResponse.json({ error: "Inicia sesión." }, { status: 401 });
  const account = await prisma.user.findUnique({
    where: { id: userId },
    select: { verificationRequired: true, emailVerifiedAt: true },
  });
  if (!account || (account.verificationRequired && !account.emailVerifiedAt))
    return NextResponse.json({ error: "Verifica tu cuenta." }, { status: 403 });
  if (!(await persistentRateLimit("market-photo:" + userId, 10, 3600)).allowed)
    return NextResponse.json({ error: "Demasiadas subidas." }, { status: 429 });
  const cloudName =
      process.env.CLOUDINARY_CLOUD_NAME ??
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    apiKey = process.env.CLOUDINARY_API_KEY,
    secret = process.env.CLOUDINARY_API_SECRET,
    preset = process.env.TRAMASSSO_MARKETPLACE_UPLOAD_PRESET;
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
    public_id: "tramassso/marketplace/" + userId + "/" + randomUUID(),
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
        marketPhoto(result.secure_url, cloudName, userId)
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
