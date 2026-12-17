"use client";
import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { makeStory, type StoryCar } from "./story";

export default function CarStory({ car }: { car: StoryCar }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="trm-action-secondary"
        onClick={() => setOpen(true)}
      >
        Crear historia y QR
      </button>
      {open && <Preview car={car} close={() => setOpen(false)} />}
    </>
  );
}

function Preview({ car, close }: { car: StoryCar; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null),
    qr = useRef<SVGSVGElement>(null);
  const [asset, setAsset] = useState<{
    file: File;
    src: string;
    missing: boolean;
  } | null>(null);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    let active = true,
      src = "";
    makeStory(car, qr.current!)
      .then((data) => {
        if (!active) return;
        src = URL.createObjectURL(data.file);
        setAsset({ ...data, src });
      })
      .catch(() => {
        if (active)
          setNotice("No se pudo crear la historia. Puedes descargar el QR.");
      });
    return () => {
      active = false;
      if (src) URL.revokeObjectURL(src);
    };
  }, [car]);
  async function share() {
    if (!asset) return;
    try {
      await navigator.share({ files: [asset.file] });
    } catch (e) {
      if (!(e instanceof Error && e.name === "AbortError"))
        setNotice("Descarga el PNG y compártelo desde tu galería.");
    }
  }
  function downloadQR() {
    const link = document.createElement("a");
    link.href =
      "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(new XMLSerializer().serializeToString(qr.current!));
    link.download = "tramassso-qr.svg";
    link.click();
  }
  return (
    <dialog
      ref={dialog}
      onClose={close}
      aria-label="Historia del coche"
      className="m-auto max-h-[94dvh] w-[min(94vw,42rem)] overflow-auto rounded-3xl border border-white/15 bg-zinc-950 p-5 text-white backdrop:bg-black/80"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <strong>Historia · 1080 × 1920</strong>
        <button
          type="button"
          className="p-2 text-sm"
          onClick={() => dialog.current?.close()}
        >
          Cerrar ✕
        </button>
      </div>
      <div className="grid items-center gap-5 sm:grid-cols-2">
        <div className="mx-auto grid aspect-[9/16] w-full max-w-[min(16rem,28dvh)] place-items-center overflow-hidden rounded-xl bg-zinc-900">
          {asset ? (
            // The preview uses the same local PNG as the download.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={asset.src}
              alt={"Historia de " + car.make + " " + car.model}
            />
          ) : (
            <p role="status">
              {notice ? "Sin vista previa" : "Creando historia…"}
            </p>
          )}
        </div>
        <div className="grid gap-3 text-sm">
          <QRCodeSVG
            value={car.url}
            ref={qr}
            size={576}
            marginSize={4}
            level="M"
            className="hidden"
          />
          <p className="leading-6 text-zinc-300">
            El QR abre la ficha pública del coche. Revisa la foto y la matrícula
            antes de compartir.
          </p>
          {asset?.missing && (
            <p className="text-orange-300">
              No se pudo cargar la foto. Se usará el diseño con el año.
            </p>
          )}
          {asset && navigator.canShare?.({ files: [asset.file] }) && (
            <button type="button" onClick={share} className="trm-action">
              Compartir imagen
            </button>
          )}
          {asset && (
            <a
              href={asset.src}
              download={asset.file.name}
              className="trm-action-secondary"
            >
              Descargar historia PNG
            </a>
          )}
          <button
            type="button"
            onClick={downloadQR}
            className="trm-action-secondary"
          >
            Descargar QR para imprimir
          </button>
          <p role="status">{notice}</p>
        </div>
      </div>
    </dialog>
  );
}
