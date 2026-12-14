import { redirect } from "next/navigation";
import { getCurrentAdminSession, isAdminRole } from "@/app/lib/admin-auth";
import { prisma } from "@/app/lib/prisma";
import {
  reportReasons,
  marketEnabled,
  marketPrice,
  marketPhoto,
} from "@/app/lib/marketplace";
import { MarketButton } from "@/components/marketplace/MarketActions";
import Image from "next/image";
export const dynamic = "force-dynamic";
export default async function MarketAdmin() {
  const session = await getCurrentAdminSession();
  if (!session) redirect("/");
  const account = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });
  if (!isAdminRole(account?.role)) redirect("/");
  if (!marketEnabled())
    return (
      <p className="trm-surface p-6 text-zinc-400">Mercadillo desactivado.</p>
    );
  const reports = await prisma.marketplaceReport.findMany({
    where: {
      resolvedAt: null,
      listing: { marketplacePilot: true, status: "active" },
    },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    take: 50,
    select: {
      id: true,
      reason: true,
      listing: { select: { id: true, title: true } },
    },
  });
  const items = await prisma.marketplaceListing.findMany({
    where: { marketplacePilot: true, status: { in: ["pending", "active"] } },
    take: 100,
    orderBy: [{ status: "desc" }, { createdAt: "asc" }],
    select: {
      id: true,
      title: true,
      description: true,
      price: true,
      status: true,
      category: true,
      condition: true,
      location: true,
      imageUrls: true,
      sellerId: true,
      seller: { select: { username: true } },
    },
  });
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <h1 className="font-aeroblade text-3xl uppercase">
        Moderación del mercadillo.
      </h1>
      <p className="text-sm text-zinc-400">
        Revisa texto, precio, categoría, compatibilidad y foto. Retira anuncios
        prohibidos o sospechosos.
      </p>
      {reports.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-aeroblade text-2xl uppercase text-orange-400">
            Denuncias pendientes
          </h2>
          {reports.map((r) => (
            <article key={r.id} className="trm-surface p-5">
              <p className="trm-kicker">
                {reportReasons[r.reason as keyof typeof reportReasons]}
              </p>
              <a
                href={"/mercadillo/" + r.listing.id}
                target="_blank"
                rel="noopener noreferrer"
                className="my-3 block break-words underline"
              >
                Revisar anuncio · {r.listing.title}
              </a>
              <div className="flex flex-wrap gap-2">
                <MarketButton
                  id={r.id}
                  action="dismiss"
                  label="Descartar denuncia"
                />
                <MarketButton
                  id={r.listing.id}
                  action="hide"
                  label="Retirar anuncio"
                />
              </div>
            </article>
          ))}
        </section>
      ) : null}
      <h2 className="font-aeroblade text-2xl uppercase">Anuncios</h2>
      {items.map((i) => {
        let src = "";
        try {
          const candidate = JSON.parse(i.imageUrls || "[]")[0];
          if (
            typeof candidate === "string" &&
            marketPhoto(
              candidate,
              process.env.CLOUDINARY_CLOUD_NAME ??
                process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ??
                "",
              i.sellerId,
            )
          )
            src = candidate;
        } catch {}
        return (
          <article key={i.id} className="trm-surface p-5">
            <p className="trm-kicker">
              {i.status} / @{i.seller.username} / {i.location} / {i.category} /{" "}
              {i.condition}
            </p>
            <h2 className="mt-3 break-words font-bold">
              {i.title} · {marketPrice(i.price)}
            </h2>
            {src ? (
              <div className="relative mt-3 aspect-video max-w-sm">
                <Image
                  src={src}
                  alt={i.title}
                  fill
                  sizes="384px"
                  className="object-contain"
                />
              </div>
            ) : null}
            <p className="mt-3 whitespace-pre-wrap break-words text-sm text-zinc-300">
              {i.description}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {i.status === "pending" ? (
                <MarketButton id={i.id} action="approve" label="Aprobar" />
              ) : null}
              <MarketButton id={i.id} action="hide" label="Retirar" />
            </div>
          </article>
        );
      })}
      {!items.length ? (
        <p className="text-sm text-zinc-400">Sin anuncios para revisar.</p>
      ) : null}
    </div>
  );
}
