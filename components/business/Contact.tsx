"use client";
import { useEffect, useRef, useCallback } from "react";
import { phoneNumber } from "@/app/lib/catalog";
export default function Contact({
  storeId,
  productId,
  phone,
  title,
}: {
  storeId: string;
  productId?: string;
  phone: string | null;
  title: string;
}) {
  const seen = useRef("");
  const track = useCallback(
    (kind: string) => {
      if (
        navigator.doNotTrack === "1" ||
        ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl)
      )
        return;
      void fetch("/api/catalogo/metricas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storeId, productId, kind }),
        keepalive: true,
        credentials: "omit",
      }).catch(() => {});
    },
    [storeId, productId],
  );
  useEffect(() => {
    const key = productId || storeId;
    const view = () => {
      if (document.visibilityState === "visible" && seen.current !== key) {
        seen.current = key;
        track("view");
      }
    };
    view();
    document.addEventListener("visibilitychange", view);
    return () => document.removeEventListener("visibilitychange", view);
  }, [productId, storeId, track]);
  const number = phoneNumber(phone);
  const path = productId ? "/catalogo/" + productId : "/tiendas/" + storeId;
  return number ? (
    <a
      className="trm-action"
      href={
        "https://wa.me/" +
        number +
        "?text=" +
        encodeURIComponent(
          "Hola, he visto " +
            title +
            " en Tramassso. ¿Me pueden dar más información? https://www.tramassso.com" +
            path,
        )
      }
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track("contact")}
    >
      Consultar por WhatsApp ↗
    </a>
  ) : null;
}
