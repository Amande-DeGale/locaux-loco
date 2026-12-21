import { useEffect, useRef, useState } from "react";

const PAYPAL_CLIENT_ID =
  "BAA1ATPhlH8O6llx4TApLWxF5EQNAB6yKk-1PXBTqqWLaF-0aQZldnQMypJ46mEBqJ3zuWifNaZBwsRh_k";

declare global {
  interface Window {
    paypal?: {
      Buttons: (config: Record<string, unknown>) => {
        render: (el: string | HTMLElement) => Promise<void>;
      };
    };
  }
}

let sdkPromise: Promise<void> | null = null;

function loadPayPalSdk(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.paypal) return Promise.resolve();
  if (sdkPromise) return sdkPromise;
  const promise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-paypal-sdk="subscription"]',
    );
    if (existing) {
      const state = existing.dataset["paypalSdkState"];
      if (state === "loaded") {
        resolve();
        return;
      }
      if (state === "failed") {
        reject(new Error("PayPal SDK load failed"));
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("PayPal SDK load failed")), {
        once: true,
      });
      return;
    }
    const script = document.createElement("script");
    script.src = `https://www.paypal.com/sdk/js?client-id=${PAYPAL_CLIENT_ID}&vault=true&intent=subscription`;
    script.dataset["paypalSdk"] = "subscription";
    script.dataset["paypalSdkState"] = "loading";
    script.async = true;
    script.onload = () => {
      script.dataset["paypalSdkState"] = "loaded";
      resolve();
    };
    script.onerror = () => {
      script.dataset["paypalSdkState"] = "failed";
      reject(new Error("PayPal SDK load failed"));
    };
    document.body.appendChild(script);
  }).catch((err: unknown) => {
    sdkPromise = null;
    throw err;
  });
  sdkPromise = promise;
  return promise;
}

type Props = {
  planId: string;
  label?: string;
  /** dark = fond foncé (carte proprio) */
  variant?: "light" | "dark";
};

type Status = "idle" | "loading" | "ready" | "error" | "success";

/** Au-delà de ce délai, on cesse d'afficher « Chargement du paiement… ». */
const LOADING_TIMEOUT_MS = 10_000;

export function PayPalSubscribeButton({ planId, label, variant = "light" }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [subId, setSubId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const el = containerRef.current;
    if (!el || !planId) return;

    el.innerHTML = "";
    setStatus("loading");

    const timeout = window.setTimeout(() => {
      if (!cancelled) setStatus((s) => (s === "loading" ? "error" : s));
    }, LOADING_TIMEOUT_MS);

    const settle = (next: "ready" | "error") => {
      if (cancelled) return;
      window.clearTimeout(timeout);
      setStatus(next);
    };

    loadPayPalSdk()
      .then(() => {
        if (cancelled || !containerRef.current) return;
        if (!window.paypal) {
          settle("error");
          return;
        }
        return window.paypal
          .Buttons({
            style: {
              shape: "pill",
              color: "gold",
              layout: "vertical",
              label: "subscribe",
            },
            createSubscription: (
              _data: unknown,
              actions: { subscription: { create: (o: { plan_id: string }) => Promise<string> } },
            ) => {
              return actions.subscription.create({ plan_id: planId });
            },
            onApprove: (data: { subscriptionID?: string }) => {
              if (data.subscriptionID) {
                window.clearTimeout(timeout);
                setSubId(data.subscriptionID);
                setStatus("success");
              }
            },
            onError: () => {
              settle("error");
            },
          })
          .render(containerRef.current)
          .then(() => settle("ready"));
      })
      .catch(() => settle("error"));

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [planId]);

  if (status === "success") {
    return (
      <p
        className={`mt-3 text-sm font-semibold ${variant === "dark" ? "text-primary-foreground" : "text-primary"}`}
      >
        Abonnement activé{subId ? ` (${subId.slice(0, 8)}…)` : ""}. Merci !
      </p>
    );
  }

  return (
    <div className="mt-4">
      {label ? (
        <p
          className={`mb-2 text-xs font-bold ${variant === "dark" ? "opacity-80" : "text-muted-foreground"}`}
        >
          {label}
        </p>
      ) : null}
      <div ref={containerRef} className="min-h-[45px]" />
      {status === "loading" && (
        <p className={`text-xs ${variant === "dark" ? "opacity-70" : "text-muted-foreground"}`}>
          Chargement du paiement…
        </p>
      )}
      {status === "error" && (
        <p className="text-xs font-semibold text-destructive">
          Paiement indisponible pour le moment. Réessaie plus tard.
        </p>
      )}
    </div>
  );
}
