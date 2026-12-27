"use client";

import { PothiFolio } from "@/components/shivlilamrit/pothi-folio";

export function BookReader({ fallbackPage }: { fallbackPage: number }) {
  // Match the static HTML first. PothiFolio reads the URL after mounting and on popstate.
  return <PothiFolio initialPage={fallbackPage} />;
}
