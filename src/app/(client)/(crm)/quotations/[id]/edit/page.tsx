"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";

export default function EditQuotationPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  useEffect(() => {
    if (id) {
      router.replace(`/quotations/new?revisionOf=${id}`);
    }
  }, [id, router]);

  return (
    <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6 text-slate-600 font-semibold text-xs">
      Loading quotation editor...
    </div>
  );
}
