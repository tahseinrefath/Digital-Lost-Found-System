"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ItemForm } from "@/components/ItemForm";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import type { Item } from "@/types";

function EditLostContent() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  const [item, setItem] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading || !id) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    apiFetch<{ item: Item }>(`/api/lost/${id}`)
      .then((res) => setItem(res.item))
      .catch((err) => setError(err instanceof Error ? err.message : "Lost item not found."))
      .finally(() => setLoading(false));
  }, [authLoading, user, id, router]);

  if (!id) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center text-sm text-rose-400">
        Missing lost item ID.
      </div>
    );
  }

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center text-sm text-slate-400">
        Loading item...
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center text-sm text-rose-400">
        {error || "Lost item not found."}
      </div>
    );
  }

  return <ItemForm kind="lost" mode="edit" initialItem={item} />;
}

export default function EditLostPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-16 text-center text-sm text-slate-400">
          Loading item...
        </div>
      }
    >
      <EditLostContent />
    </Suspense>
  );
}
