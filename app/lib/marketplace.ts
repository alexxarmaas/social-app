import { z } from "zod";
export const marketCategories = {
  parts: "Recambios",
  wheels: "Llantas y neumáticos",
  accessories: "Accesorios",
  engine: "Motor y transmisión",
} as const;
export const marketConditions = {
  new: "Nuevo",
  used: "Usado",
  refurbished: "Reacondicionado",
} as const;
export const marketIslands = [
  "Gran Canaria",
  "Tenerife",
  "Lanzarote",
  "Fuerteventura",
  "La Palma",
  "La Gomera",
  "El Hierro",
  "La Graciosa",
] as const;
export const reportReasons = {
  fraud: "Posible estafa",
  prohibited: "Artículo prohibido",
  privacy: "Datos personales expuestos",
  misleading: "Información engañosa",
  spam: "Publicidad o duplicado",
} as const;
const category = z.enum(["parts", "wheels", "accessories", "engine"]);
const condition = z.enum(["new", "used", "refurbished"]);
const id = z.string().uuid();
const message = z.string().trim().min(5).max(800);
export const marketListingInput = z
  .object({
    title: z.string().trim().min(5).max(90),
    description: z.string().trim().min(20).max(1800),
    price: z
      .number()
      .min(0.01)
      .max(20000)
      .refine((n) => Math.abs(n * 100 - Math.round(n * 100)) < 0.000001),
    category,
    condition,
    location: z.enum(marketIslands),
    imageUrl: z.union([z.literal(""), z.string().url().max(700)]),
    consent: z.literal(true),
  })
  .strict();
export const marketAction = z.discriminatedUnion("action", [
  z
    .object({
      action: z.literal("report"),
      id,
      reason: z.enum(
        Object.keys(reportReasons) as (keyof typeof reportReasons)[],
      ),
    })
    .strict(),
  z.object({ action: z.literal("dismiss"), id }).strict(),
  z
    .object({ action: z.literal("create"), listing: marketListingInput })
    .strict(),
  z.object({ action: z.literal("close"), id }).strict(),
  z.object({ action: z.literal("withdraw"), id }).strict(),
  z.object({ action: z.literal("approve"), id }).strict(),
  z.object({ action: z.literal("hide"), id }).strict(),
  z.object({ action: z.literal("inquire"), id, message }).strict(),
  z.object({ action: z.literal("reply"), id, message }).strict(),
]);
export function marketEnabled() {
  return process.env.TRAMASSSO_MARKETPLACE_ENABLED === "true";
}
export function marketPhoto(value: string, cloud: string, userId: string) {
  if (
    !value ||
    !/^[a-zA-Z0-9_-]+$/.test(cloud) ||
    !id.safeParse(userId).success
  )
    return false;
  try {
    const u = new URL(value);
    return (
      u.protocol === "https:" &&
      u.hostname === "res.cloudinary.com" &&
      !u.port &&
      !u.username &&
      !u.password &&
      !u.search &&
      !u.hash &&
      u.pathname.startsWith("/" + cloud + "/image/upload/") &&
      new RegExp(
        "^/" +
          cloud.replace(/[^a-zA-Z0-9_-]/g, "") +
          "/image/upload/v[0-9]+/tramassso/marketplace/" +
          userId +
          "/[a-f0-9-]+\\.(jpg|jpeg|png|webp|avif)$",
        "i",
      ).test(u.pathname)
    );
  } catch {
    return false;
  }
}
export function marketPrice(price: number) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
  }).format(price);
}
