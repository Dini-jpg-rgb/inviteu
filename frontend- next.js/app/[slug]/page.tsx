import React, { Suspense } from "react";
import { PublicInvitationView } from "@/components/invitations/PublicInvitationView";

export default async function GuestInvitationPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;

  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full bg-[#FAF6F0] flex items-center justify-center text-xs text-[#5A3D28]">
          Memuat undangan...
        </div>
      }
    >
      <PublicInvitationView slug={decodeURIComponent(slug)} />
    </Suspense>
  );
}
