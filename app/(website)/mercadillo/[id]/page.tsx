import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import {
  marketEnabled,
  marketPrice,
  marketPhoto,
  marketConditions,
} from "@/app/lib/marketplace";
import {
  MarketMessage,
  MarketReport,
} from "@/components/marketplace/MarketActions";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Anuncio del mercadillo",
  robots: { index: false, follow: true },
};
export default async function MarketDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!marketEnabled()) notFound();
  const { id } = await params;
  const item = await prisma.marketplaceListing.findFirst({
    where: { id, marketplacePilot: true, status: "active" },
    select: {
      id: true,
      title: true,
      description: true,
      price: true,
      location: true,
      condition: true,
      imageUrls: true,
      sellerId: true,
      seller: { select: { username: true } },
    },
  });
  if (!item) notFound();
  const session = await getServerSession(authOptions);
  const own = session?.user?.id === item.sellerId;
  let src = "";
  try {
    const candidate = JSON.parse(item.imageUrls || "[]")[0];
    if (
      typeof candidate === "string" &&
      marketPhoto(
        candidate,
        process.env.CLOUDINARY_CLOUD_NAME ??
          process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ??
          "",
        item.sellerId,
      )
    )
      src = candidate;
  } catch {}
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 text-white">
      <Link className="text-sm text-orange-400 underline" href="/mercadillo">
        Volver al mercadillo
      </Link>
      <article className="trm-surface mt-6 overflow-hidden">
        {src ? (
          <div className="relative aspect-video">
            <Image
              src={src}
              alt={item.title}
              fill
              sizes="(max-width:900px) 100vw, 900px"
              className="object-contain"
            />
          </div>
        ) : null}
        <div className="p-5 sm:p-8">
          <p className="trm-kicker">
            {item.location} /{" "}
            {marketConditions[
              item.condition as keyof typeof marketConditions
            ] ?? item.condition}
          </p>
          <h1 className="trm-display mt-4 break-words uppercase">
            {item.title}
          </h1>
          <p className="mt-4 text-3xl font-bold text-orange-400">
            {marketPrice(item.price)}
          </p>
          <p className="mt-6 whitespace-pre-wrap break-words text-sm leading-7 text-zinc-300">
            {item.description}
          </p>
          <p className="mt-6 text-sm">
            Vendedor:{" "}
            <Link
              className="text-orange-400 underline"
              href={"/members/" + encodeURIComponent(item.seller.username)}
            >
              @{item.seller.username}
            </Link>
          </p>
          {own ? (
            <Link
              className="trm-action-secondary mt-5"
              href="/mercadillo/mis-anuncios"
            >
              Gestionar anuncio
            </Link>
          ) : session?.user?.id ? (
            <>
              <MarketMessage id={item.id} action="inquire" />
              <MarketReport key={item.id} id={item.id} />
            </>
          ) : (
            <Link
              className="trm-action mt-5"
              href={
                "/login?next=" + encodeURIComponent("/mercadillo/" + item.id)
              }
            >
              Entrar para consultar
            </Link>
          )}
          <p className="mt-6 text-xs leading-6 text-zinc-400">
            Comprueba el artículo y su compatibilidad antes de pagar. Tramassso
            no intermedia en el pago ni garantiza el estado del artículo. Para
            enviar detalles por correo,{" "}
            <a
              className="text-orange-400 underline"
              href={
                "mailto:partnerships@tramassso.com?subject=" +
                encodeURIComponent("Denuncia mercadillo " + item.id)
              }
            >
              contacta con el equipo
            </a>{" "}
            indicando el identificador {item.id}.
          </p>
        </div>
      </article>
    </main>
  );
}
