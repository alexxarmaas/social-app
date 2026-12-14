import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/lib/auth";
import { marketEnabled } from "@/app/lib/marketplace";
import { MarketCreate } from "@/components/marketplace/MarketActions";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Nuevo anuncio",
  robots: { index: false, follow: false },
};
export default async function NewMarket() {
  if (!marketEnabled()) notFound();
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login?next=%2Fmercadillo%2Fnuevo");
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 text-white">
      <p className="trm-kicker">Mercadillo / Publicar</p>
      <h1 className="trm-display mt-4 uppercase">Nuevo anuncio.</h1>
      <p className="mt-4 text-sm text-zinc-400">
        El equipo revisará tu anuncio antes de hacerlo público.
      </p>
      <MarketCreate
        photosEnabled={Boolean(
          process.env.TRAMASSSO_MARKETPLACE_UPLOAD_PRESET &&
          process.env.CLOUDINARY_API_KEY &&
          process.env.CLOUDINARY_API_SECRET &&
          (process.env.CLOUDINARY_CLOUD_NAME ||
            process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME),
        )}
      />
    </main>
  );
}
