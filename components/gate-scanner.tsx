"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Html5Qrcode } from "html5-qrcode";
import { Camera } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { queryKeys } from "@/lib/queries";

interface ScanResult {
  outcome: "valid" | "already_used" | "invalid" | "error";
  message: string;
  scanned_at?: string;
  participant?: {
    id: string;
    name: string;
    email: string;
    answers?: Record<string, string>;
  };
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function GateScanner({ eventId }: { eventId: string }) {
  const queryClient = useQueryClient();
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const processingRef = useRef(false);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [manualToken, setManualToken] = useState("");
  const [checking, setChecking] = useState(false);
  const [scanSession, setScanSession] = useState(0);

  const stopCamera = useCallback(async () => {
    const instance = scannerRef.current;
    if (!instance) return;
    try {
      if (instance.isScanning) {
        await instance.stop();
      }
      instance.clear();
    } catch {
      // Ignore cleanup errors
    } finally {
      scannerRef.current = null;
      setCameraActive(false);
    }
  }, []);

  const verifyTicket = useCallback(
    async (rawToken: string) => {
      if (processingRef.current) return;
      processingRef.current = true;
      setChecking(true);

      const token = rawToken.trim();
      if (!UUID_REGEX.test(token)) {
        navigator.vibrate?.([120, 60, 120]);
        setResult({
          outcome: "invalid",
          message: "Not a valid Kountt ticket QR code.",
        });
        setChecking(false);
        await stopCamera();
        return;
      }

      const supabase = createClient();
      const { data, error } = await supabase.rpc("check_in_ticket", {
        p_event_id: eventId,
        p_ticket_token: token,
      });

      if (error || !data) {
        navigator.vibrate?.([120, 60, 120]);
        setResult({
          outcome: "error",
          message: error?.message ?? "Failed to verify ticket.",
        });
      } else {
        const res = data as ScanResult;
        if (res.outcome === "valid") {
          navigator.vibrate?.(80);
          void queryClient.invalidateQueries({
            queryKey: queryKeys.eventArrivals(eventId),
          });
          void queryClient.invalidateQueries({
            queryKey: queryKeys.eventOverview(eventId),
          });
        } else {
          navigator.vibrate?.([120, 60, 120]);
        }
        setResult(res);
      }

      setChecking(false);
      await stopCamera();
    },
    [eventId, queryClient, stopCamera]
  );

  function resetAndScan() {
    setCameraError(null);
    setResult(null);
    processingRef.current = false;
    setScanSession((n) => n + 1);
  }

  useEffect(() => {
    let cancelled = false;
    const instance = new Html5Qrcode("kountt-qr-reader");
    scannerRef.current = instance;

    instance
      .start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decodedText) => {
          void verifyTicket(decodedText);
        },
        () => {
          // Ignore per-frame decode misses
        }
      )
      .then(() => {
        if (!cancelled) setCameraActive(true);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setCameraError(
            err instanceof Error
              ? err.message
              : "Could not access camera. Check browser camera permissions."
          );
          setCameraActive(false);
        }
      });

    return () => {
      cancelled = true;
      void stopCamera();
    };
  }, [scanSession, verifyTicket, stopCamera]);

  async function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!manualToken.trim()) return;
    await verifyTicket(manualToken);
    setManualToken("");
  }

  const answerEntries = Object.entries(result?.participant?.answers ?? {}).filter(
    ([, v]) => String(v ?? "").trim().length > 0
  );

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      <div className="lg:col-span-7">
        {!result && (
          <div className="surface-card overflow-hidden p-5">
            <div
              id="kountt-qr-reader"
              className="mx-auto w-full max-w-md overflow-hidden rounded-lg bg-zinc-950"
            />

            {!cameraActive && !cameraError && (
              <p className="mt-3 text-center text-xs text-ink-muted">
                Starting camera...
              </p>
            )}

            {cameraError && (
              <div className="mt-4 rounded-lg border border-hairline bg-canvas p-5 text-center">
                <p className="text-[13px] text-ink-secondary">{cameraError}</p>
                <button
                  type="button"
                  onClick={resetAndScan}
                  className="btn-primary mt-3 inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium"
                >
                  <Camera className="h-3.5 w-3.5" />
                  Retry Camera
                </button>
              </div>
            )}

            {checking && (
              <p className="mt-3 text-center text-[13px] font-medium text-ink">
                Verifying ticket...
              </p>
            )}
          </div>
        )}

        {result && (
          <div
            className={`rounded-xl border p-6 ${
              result.outcome === "valid"
                ? "border-success-border bg-success-soft text-success"
                : result.outcome === "already_used"
                  ? "border-danger-border bg-danger-soft text-danger"
                  : "border-warning-border bg-warning-soft text-warning"
            }`}
          >
            <p className="text-xs font-medium opacity-80">
              {result.outcome === "valid"
                ? "Entry Granted"
                : result.outcome === "already_used"
                  ? "Duplicate Scan"
                  : "Rejected"}
            </p>
            <h2 className="mt-1 text-lg font-semibold">
              {result.outcome === "valid"
                ? "Valid Ticket — Checked In"
                : result.outcome === "already_used"
                  ? "Already Checked In"
                  : "Invalid Ticket"}
            </h2>
            <p className="mt-1 text-[13px] opacity-90">{result.message}</p>

            {result.participant && (
              <div className="mt-4 rounded-lg border border-hairline bg-surface p-4 text-ink">
                <p className="text-sm font-semibold">{result.participant.name}</p>
                <p className="text-xs text-ink-secondary">{result.participant.email}</p>

                {result.scanned_at && (
                  <p className="mt-2 text-xs font-medium text-danger">
                    First scanned at{" "}
                    {new Date(result.scanned_at).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                )}

                {answerEntries.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {answerEntries.map(([k, v]) => (
                      <span
                        key={k}
                        className="rounded-md bg-surface-subtle px-2 py-0.5 text-xs text-ink-secondary"
                      >
                        <span className="font-medium text-ink">{k}:</span> {v}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={resetAndScan}
              className="btn-primary mt-5 w-full rounded-lg px-4 py-2.5 text-xs font-medium"
            >
              Scan Next Ticket
            </button>
          </div>
        )}
      </div>

      <form onSubmit={handleManualSubmit} className="surface-card p-5 lg:col-span-5">
        <label htmlFor="manual-token" className="field-label">
          Manual Ticket Token
        </label>
        <div className="mt-1 flex gap-2">
          <input
            id="manual-token"
            type="text"
            value={manualToken}
            onChange={(e) => setManualToken(e.target.value)}
            placeholder="Paste ticket UUID..."
            className="input-field font-mono text-xs"
          />
          <button
            type="submit"
            disabled={checking}
            className="btn-primary shrink-0 rounded-lg px-4 py-2 text-xs font-medium"
          >
            Verify
          </button>
        </div>
      </form>
    </div>
  );
}
