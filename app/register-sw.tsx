"use client";
import { useEffect } from "react";

export default function RegisterSW() {
  useEffect(() => {
    // Dev files keep the same names, so caching them would show old styles.
    if (process.env.NODE_ENV !== "production") return;
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => console.log("✅ Service Worker registered:", reg))
        .catch((err) => console.error("❌ SW registration failed:", err));
    }
  }, []);

  return null;
}
