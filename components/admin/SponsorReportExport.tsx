"use client";
import { sponsorCsv, type SponsorReportRow } from "@/app/lib/sponsor-metrics";
export default function SponsorReportExport({
  rows,
  range,
}: {
  rows: SponsorReportRow[];
  range: string;
}) {
  return (
    <button
      type="button"
      className="trm-action-secondary"
      disabled={!rows.length}
      onClick={() => {
        const url = URL.createObjectURL(
          new Blob([sponsorCsv(rows)], { type: "text/csv;charset=utf-8" }),
        );
        const a = document.createElement("a");
        a.href = url;
        a.download = "tramassso-colaboradores-" + range + ".csv";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }}
    >
      Exportar CSV
    </button>
  );
}
