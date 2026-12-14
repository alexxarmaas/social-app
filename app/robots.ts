import type { MetadataRoute } from "next";
import { metadataBase } from "@/app/lib/seo";

export default function robots(): MetadataRoute.Robots {
  // Previews must not compete with the real domain in Google.
  if (process.env.VERCEL_ENV === "preview" || process.env.TRAMASSSO_STAGING_MODE === "true") {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }

  return {
    rules: [{
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin", "/api", "/acceso-interno-tramassso", "/account",
        "/garage/mine", "/garage/new", "/garage/favoritos", "/login", "/register",
        "/my-events", "/entry", "/tickets", "/verify-email",
        "/forgot-password", "/reset-password", "/notifications", "/mi-tramassso",
        "/reccemind", "/acceso-reccemind", "/clubs/new", "/mercadillo/nuevo", "/mercadillo/mis-anuncios",
      ],
    }],
    sitemap: new URL("/sitemap.xml", metadataBase).toString(),
  };
}
