import { phoneNumber } from "./catalog";

type Store = {
  published: boolean;
  verified: boolean;
  island: string;
  phone: string | null;
};

export function missingContact(store: Pick<Store, "island" | "phone">) {
  const missing = [];
  if (!store.island) missing.push("la isla");
  if (!phoneNumber(store.phone)) missing.push("un WhatsApp válido");
  return missing.join(" y ");
}

// Only a published, verified shop linked to a current partner appears in storefronts().
export function publicationStatus(
  store: Store,
  linked: boolean,
  selected: number,
) {
  const active = linked && store.verified;
  const published = active && store.published;
  const missing = missingContact(store);
  const title = !active
    ? "Sin acceso"
    : published
      ? "Escaparate publicado"
      : "Escaparate privado";
  const detail = !active
    ? "El catálogo está desactivado."
    : !published
      ? missing
        ? "Para publicar, completa " + missing + " y confirma la publicación."
        : "Falta confirmar la publicación del escaparate."
      : !selected
        ? "El escaparate está vacío. Elige Mostrar en una ficha para añadirla al catálogo."
        : "Las fichas publicadas aparecen en el catálogo y en el escaparate.";
  return {
    title,
    detail,
    published,
    selected,
    publicCount: published ? selected : 0,
  };
}
