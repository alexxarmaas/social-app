import {redirect} from "next/navigation";
import {BONOA_PUBLIC_URL} from "@/app/lib/bonoa-link";

// Public navigation only. Do not start the legacy SSO flow until Bonoa
// implements and validates its receiving callback.
export default function BonoaEntryPage(){redirect(BONOA_PUBLIC_URL);}
