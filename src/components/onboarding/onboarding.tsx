"use client";

import type { ReactNode } from "react";
import { useMounted } from "@/hooks/use-mounted";
import ProductTour from "./product-tour";

/** Wraps the app and runs the first-visit product tour once the page has mounted. */
export default function SupportOnboarding({ children }: { children: ReactNode }) {
  const mounted = useMounted();

  return (
    <>
      {children}
      <ProductTour active={mounted} />
    </>
  );
}
