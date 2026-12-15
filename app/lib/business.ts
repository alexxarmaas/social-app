import { marketIslands } from "./marketplace";
import { z } from "zod";
export const limit = 50;
export const availability = {
  available: "Disponible",
  order: "Por encargo",
  out: "Agotado o sin plazas",
};
const id = z.string().uuid(),
  field = (n: number) => z.string().trim().max(n);
const link = field(500).refine(
  (v) => !v || (/^https:\/\//i.test(v) && URL.canParse(v)),
);
const version = z.object({ id, updatedAt: z.string().datetime() });
const amount = field(12)
  .regex(/^$|^\d{1,7}([.,]\d{1,2})?$/)
  .transform((v) =>
    v === "" ? null : Math.round(Number(v.replace(",", ".")) * 100),
  );
export const businessAction = z
  .discriminatedUnion("action", [
    z
      .object({
        action: z.literal("link"),
        partnerId: id,
        username: field(100).min(1),
        email: z.string().trim().toLowerCase().email(),
      })
      .strict(),
    z
      .object({ action: z.literal("access"), id, verified: z.boolean() })
      .strict(),
    z
      .object({
        action: z.literal("profile"),
        published: z.boolean().default(false),
        island: z.union([z.literal(""), z.enum(marketIslands)]).default(""),
        name: field(120).min(2),
        description: field(1000),
        location: field(200),
        openingHours: field(500),
        phone: field(22).regex(/^$|^\+?[0-9 ]{9,21}$/),
        website: link,
        instagram: link,
        logo: field(700),
        banner: field(700),
      })
      .strict(),
    z
      .object({
        action: z.literal("save"),
        edit: version.strict().nullable(),
        kind: z.enum(["product", "service"]),
        title: field(100).min(2),
        description: field(1500),
        brand: field(80),
        category: field(80).min(2),
        availability: z.enum(["available", "order", "out"]),
        image: field(700),
        price: amount,
        previousPrice: amount.optional().default(null),
        featured: z.boolean().default(false),
      })
      .strict(),
    version
      .extend({ action: z.literal("visibility"), visible: z.boolean() })
      .strict(),
    version.extend({ action: z.literal("delete") }).strict(),
  ])
  .refine(
    (d) =>
      d.action !== "save" ||
      d.previousPrice === null ||
      (d.price !== null && d.previousPrice > d.price),
    "Revisa el precio anterior",
  );
export function validBusinessImage(
  value: string,
  owner: string,
  cloud: string,
) {
  if (!value) return true;
  const prefix = "https://res.cloudinary.com/" + cloud + "/image/upload/";
  if (!cloud || !value.startsWith(prefix)) return false;
  const match =
    /^v\d+\/tramassso\/business\/([a-f0-9-]+)\/([a-f0-9-]+)\.webp$/i.exec(
      value.slice(prefix.length),
    );
  return !!match && match[1] === owner && id.safeParse(match[2]).success;
}
