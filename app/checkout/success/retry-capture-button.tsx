"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RetryCaptureButton({ orderID }: { orderID: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function retryCapture() {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch("/api/paypal/capture-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderID }),
      });
      const result: unknown = await response.json();
      if (!response.ok && response.status !== 202) {
        throw new Error(
          isRecord(result) && typeof result.error === "string"
            ? result.error
            : "Could not verify the payment.",
        );
      }
      if (isRecord(result) && result.status === "COMPLETED") {
        router.refresh();
        return;
      }
      setMessage("PayPal is still processing the payment. Check again in a moment.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not verify the payment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={retryCapture}
        disabled={busy}
        className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? "Checking payment…" : "Check payment status"}
      </button>
      {message && <p role="status" className="mt-3 text-sm text-slate-600">{message}</p>}
    </div>
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
