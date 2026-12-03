"use client";

import { useEffect, useState } from "react";
import { Toast } from "@/components/ui/Toast";

// One toast at a time for Create's pages: say() shows a message for 4 s; each call has its own id, so the same
// message twice shows twice.
export type Say = (message: string, tone?: "success" | "danger") => void;
let toastSeq = 0;

export function useToast(): { say: Say; toast: React.ReactNode } {
  const [toast, setToast] = useState<{ id: number; message: string; tone: "success" | "danger" } | null>(null);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);
  const say: Say = (message, tone = "success") => setToast({ id: ++toastSeq, message, tone });
  return { say, toast: <Toast id={toast?.id} message={toast?.message ?? null} tone={toast?.tone} /> };
}
