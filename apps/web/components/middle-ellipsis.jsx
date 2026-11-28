"use client";

import { useLayoutEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

// Shows as much of both ends as the container allows. Truncation is measured
// in whole characters, so a glyph is never clipped mid-stroke.
export function MiddleEllipsis({ value, className, ellipsisClassName }) {
  const text = String(value ?? "");
  const ref = useRef(null);
  const [fit, setFit] = useState({ left: 0, right: 0 });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    let cancelled = false;

    const measure = () => {
      if (!text) return;
      const style = getComputedStyle(el);
      const context = document.createElement("canvas").getContext("2d");
      if (!context) return;

      context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;

      const charWidth = context.measureText("0").width || 1;
      const separator = context.measureText("…").width + 6;
      const available = Math.max(0, el.clientWidth - separator);
      const left = Math.floor(available / 2 / charWidth);
      const right = Math.floor((available - left * charWidth) / charWidth);

      if (!cancelled) {
        setFit((prev) =>
          prev.left === left && prev.right === right ? prev : { left, right },
        );
      }
    };

    measure();
    document.fonts?.ready.then(measure);

    const observer = new ResizeObserver(measure);
    observer.observe(el);

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [text]);

  if (!text) return null;

  const truncated = fit.left + fit.right < text.length;

  return (
    <span
      ref={ref}
      className={cn(
        "block w-full overflow-hidden whitespace-nowrap [contain:inline-size]",
        className,
      )}
    >
      {truncated ? (
        <>
          {text.slice(0, fit.left)}
          <span className={ellipsisClassName}>…</span>
          {text.slice(text.length - fit.right)}
        </>
      ) : (
        text
      )}
    </span>
  );
}
