"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminPartnersRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/admin/user-management");
  }, [router]);

  return (
    <div className="p-8 text-center text-xs text-neutral-500">
      Mengalihkan ke User Management...
    </div>
  );
}
