"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function PageReveal({ className, children }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div
      className={cn("page-reveal flex flex-col h-full", className)}
      data-mounted={String(mounted)}
    >
      {children}
    </div>
  );
}

export function StaggerList({ className, children }) {
  return <div className={cn("stagger-list", className)}>{children}</div>;
}

export function TableReveal({ className, children }) {
  return <tbody className={cn("table-reveal", className)}>{children}</tbody>;
}

export default PageReveal;
