"use client";

import { useEffect } from "react";
import { useKombelStore } from "@/lib/store";

export function PwaRegistrar() {
  const { syncOfflineQrQueue } = useKombelStore();

  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }

    let isMounted = true;

    const registerSw = async () => {
      try {
        const reg = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
        });
        if (!isMounted) return;

        if (reg.waiting) {
          reg.waiting.postMessage({ type: "SKIP_WAITING" });
        }

        reg.addEventListener("updatefound", () => {
          const installing = reg.installing;
          if (!installing) return;
          installing.addEventListener("statechange", () => {
            if (
              installing.state === "installed" &&
              navigator.serviceWorker.controller
            ) {
              installing.postMessage({ type: "SKIP_WAITING" });
            }
          });
        });
      } catch {
        // Service worker registration failed cleanly (e.g. restricted context)
      }
    };

    registerSw();

    const handleSwMessage = (event: MessageEvent) => {
      if (event.data?.type === "SYNC_OFFLINE_QUEUE") {
        syncOfflineQrQueue();
      }
    };

    navigator.serviceWorker.addEventListener("message", handleSwMessage);

    return () => {
      isMounted = false;
      navigator.serviceWorker.removeEventListener("message", handleSwMessage);
    };
  }, [syncOfflineQrQueue]);

  return null;
}
