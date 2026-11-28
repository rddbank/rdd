"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

// Slot lives in the shell header (src/app/layout.js); pages portal their
// page-level actions into it, so a page never has to know the header layout.
export function PageActionsSlot() {
  return <div id="page-actions" className="ml-auto flex items-center gap-2" />;
}

export function PageActions({ children }) {
  const [target, setTarget] = useState(null);

  useEffect(() => {
    setTarget(document.getElementById("page-actions"));
  }, []);

  if (!target) return null;

  return createPortal(children, target);
}
