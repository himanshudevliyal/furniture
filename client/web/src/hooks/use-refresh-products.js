"use client";

import { useEffect } from "react";

const API = (process.env.NEXT_PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");
const RECHECK_MS = 5 * 60 * 1000;
const MAX_CHECKS = 25;

const lastChecked = new Map(); // "scope:slug" -> timestamp

// When a list panel opens, re-check its products against the server:
//   - removed / hidden products are dropped
//   - renamed products and changed photos are updated
// It uses the public by-slug endpoint with plain fetch (NOT the axios wrapper,
// which wipes localStorage on a 401). Network errors change nothing.
// `scope` keeps each list's 5-minute throttle separate (cart vs pinboard).
export function useRefreshProducts({ scope, isOpen, items, toRef, onGone, onUpdate }) {
  useEffect(() => {
    if (!isOpen || !API) return;

    const now = Date.now();
    const due = items
      .map((item) => ({ item, ref: toRef(item) }))
      .filter(({ ref }) => ref?.slug && now - (lastChecked.get(`${scope}:${ref.slug}`) || 0) > RECHECK_MS)
      .slice(0, MAX_CHECKS);

    due.forEach(async ({ item, ref }) => {
      lastChecked.set(`${scope}:${ref.slug}`, now);
      try {
        const res = await fetch(`${API}/products/get-by-slug/${encodeURIComponent(ref.slug)}`, {
          cache: "no-store",
        });
        if (res.status === 404) return onGone(item);
        if (!res.ok) return;
        const product = (await res.json())?.data;
        if (!product) return;
        if (product.is_active === false) return onGone(item);
        onUpdate(item, product);
      } catch {
        /* offline / server down: keep the saved copy */
      }
    });
    // Only re-run when the panel opens, not on every list change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);
}
