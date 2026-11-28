"use client";

import dynamic from "next/dynamic";

const Mesurer = dynamic(() => import("mesurer").then((mod) => mod.Mesurer), {
  ssr: false,
});

const enabled =
  process.env.NODE_ENV === "development" &&
  (process.env.NEXT_PUBLIC_MESURER === "1" ||
    (typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).has("mesurer")));

export function DevMesurer() {
  if (!enabled) {
    return null;
  }

  return <Mesurer />;
}
