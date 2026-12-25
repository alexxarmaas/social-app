import { communityRegistrationReady } from "@/app/lib/community-security";
import { growthSource } from "@/app/lib/growth";
import { safeInternalPath } from "@/app/lib/safe-redirect";
import type { Metadata } from "next";
import CommunityAuthForm from "@/components/community/CommunityAuthForm";

export const metadata: Metadata = { title: "Entrar a Tramassso", robots: { index: false, follow: false } };

export default async function LoginPage({searchParams}: {searchParams: Promise<{next?: string;via?: string}>}) {
  const query = await searchParams;
  return <CommunityAuthForm mode="login" next={safeInternalPath(typeof query.next === "string" ? query.next : null,"/mi-tramassso")} via={growthSource(query.via)} registrationOpen={communityRegistrationReady()} />;
}
