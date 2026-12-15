"use client";
import { useId, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { FiChevronDown } from "react-icons/fi";

type Props = { label: string; children: ReactNode; navigation?: boolean };

export default function CompactPanel(props: Props) {
  const path = usePathname();
  return <Panel key={path} {...props} />;
}

function Panel({ label, children, navigation }: Props) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className={
          "flex min-h-11 w-full items-center justify-between gap-2 text-sm font-bold text-orange-400 " +
          (navigation ? "lg:hidden" : "sm:hidden")
        }
      >
        {label}
        <FiChevronDown aria-hidden className={open ? "rotate-180" : ""} />
      </button>
      <div
        id={id}
        className={
          (open ? "block " : "hidden ") +
          (navigation ? "lg:block" : "sm:contents")
        }
      >
        {children}
      </div>
    </>
  );
}
