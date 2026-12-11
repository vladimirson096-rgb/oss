"use client";

import { useEffect } from "react";

/** Sets <html data-hydrated> once React has hydrated. E2E tests wait for it before interacting. */
export function HydrationMarker() {
  useEffect(() => {
    document.documentElement.dataset.hydrated = "1";
  }, []);
  return null;
}
