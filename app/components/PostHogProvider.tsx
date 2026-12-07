"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function PostHogPageView() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isFirstMount = useRef(true);

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    if (!pathname || pathname.startsWith("/studio")) return;
    if (!process.env.NEXT_PUBLIC_POSTHOG_KEY) return;

    const query = searchParams?.toString();
    const url = query
      ? `${window.location.origin}${pathname}?${query}`
      : `${window.location.origin}${pathname}`;

    void import("posthog-js").then(({ default: posthog }) => {
      if (posthog.__loaded) {
        posthog.capture("$pageview", { $current_url: url });
      }
    });
  }, [pathname, searchParams]);

  return null;
}

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    if (!key) return;
    if (window.location.pathname.startsWith("/studio")) return;

    let initialized = false;
    const initAnalytics = () => {
      if (initialized) return;
      initialized = true;
      cleanupListeners();

      void import("posthog-js").then(({ default: posthog }) => {
        if (!posthog.__loaded) {
          posthog.init(key, {
            api_host:
              process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
            person_profiles: "identified_only",
            capture_pageview: false,
            capture_pageleave: true,
            disable_session_recording: true,
            disable_surveys: true,
            loaded: (ph) => {
              ph.capture("$pageview", { $current_url: window.location.href });
            },
          });
        }
      });
    };

    const events = ["pointerdown", "keydown", "scroll"] as const;
    const cleanupListeners = () => {
      for (const evt of events) {
        window.removeEventListener(evt, initAnalytics);
      }
    };

    for (const evt of events) {
      window.addEventListener(evt, initAnalytics, { once: true, passive: true });
    }

    const timer = window.setTimeout(initAnalytics, 4500);
    return () => {
      window.clearTimeout(timer);
      cleanupListeners();
    };
  }, []);

  return (
    <>
      <Suspense fallback={null}>
        <PostHogPageView />
      </Suspense>
      {children}
    </>
  );
}
