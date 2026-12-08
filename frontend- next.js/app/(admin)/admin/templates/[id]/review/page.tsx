"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";

export default function AdminTemplateReviewRedirectPage() {
  const params = useParams();
  const router = useRouter();

  useEffect(() => {
    const rawId = (params?.id as string) || "template-1";
    router.replace(`/admin/templates/${rawId}`);
  }, [params, router]);

  return (
    <div className="p-8 text-center text-xs text-neutral-500">
      Mengarahkan ke detail template...
    </div>
  );
}
