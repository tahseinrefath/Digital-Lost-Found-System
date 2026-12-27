"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ItemForm } from "@/components/ItemForm";
import { useAuth } from "@/context/AuthContext";

export default function ReportFoundPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center text-sm text-slate-400">
        Loading...
      </div>
    );
  }

  return <ItemForm kind="found" mode="create" />;
}
