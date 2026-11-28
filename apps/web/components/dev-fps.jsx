"use client";

import { useEffect, useRef, useState } from "react";

const SAMPLE_MS = 500;
const HISTORY_SIZE = 12;

export function DevFps() {
  const historyRef = useRef([]);
  const [fps, setFps] = useState(0);
  const [min, setMin] = useState(0);

  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;

    let frameId;
    let frames = 0;
    let lastTime = performance.now();
    let samples = 0;

    const loop = (now) => {
      frames += 1;
      const elapsed = now - lastTime;

      if (elapsed >= SAMPLE_MS) {
        const value = Math.round((frames * 1000) / elapsed);
        frames = 0;
        lastTime = now;
        samples += 1;

        const history = historyRef.current;
        history.push(value);
        if (history.length > HISTORY_SIZE) history.shift();

        setFps(value);
        if (samples > 2) setMin(Math.min(...history));
      }

      frameId = requestAnimationFrame(loop);
    };

    frameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameId);
  }, []);

  if (process.env.NODE_ENV !== "development") return null;

  const low = fps > 0 && fps < 50;

  return (
    <div
      data-dev-fps
      className="pointer-events-none fixed bottom-3 right-3 z-50 rounded-md border border-border bg-card/90 px-2 py-1 font-mono text-xs tabular-nums text-muted-foreground shadow-sm"
    >
      <span className={low ? "text-destructive" : undefined}>{fps} FPS</span>
      <span className="mx-1 text-border">·</span>
      <span>min {min || "—"}</span>
    </div>
  );
}
