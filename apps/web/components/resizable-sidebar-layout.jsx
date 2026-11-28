"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
} from "react";
import { usePanelRef } from "react-resizable-panels";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar";

const SIDEBAR_WIDTH = "16rem";
const SIDEBAR_WIDTH_COLLAPSED = "3rem";
const COLLAPSE_THRESHOLD = 64;

const ResizableSidebarContext = createContext(null);

function useResizableSidebar() {
  const context = useContext(ResizableSidebarContext);

  if (!context) {
    throw new Error(
      "useResizableSidebar must be used within ResizableSidebarLayout",
    );
  }

  return context;
}

function ResizableSidebarLayout({ sidebar, children }) {
  const { open, setOpen, isMobile } = useSidebar();
  const panelRef = usePanelRef();
  const wrapperRef = useRef(null);
  const isDragging = useRef(false);
  const skipOpenEffect = useRef(false);
  const lastWidth = useRef(0);
  const dragStartWidth = useRef(0);
  const lastExpandedWidth = useRef(SIDEBAR_WIDTH);

  const resizeSidebar = (nextOpen) => {
    panelRef.current?.resize(
      nextOpen ? lastExpandedWidth.current : SIDEBAR_WIDTH_COLLAPSED,
    );
  };

  const handleWidthChange = useCallback(
    (width) => {
      if (!width) return;

      lastWidth.current = width;
      wrapperRef.current?.style.setProperty("--sidebar-width", `${width}px`);

      if (!isDragging.current) return;

      if (width >= COLLAPSE_THRESHOLD) {
        // Tentative: a drag that ends collapsed restores dragStartWidth.
        lastExpandedWidth.current = `${width}px`;
      }

      const nextOpen = width >= COLLAPSE_THRESHOLD;

      if (nextOpen !== open) {
        skipOpenEffect.current = true;
        setOpen(nextOpen);
      }
    },
    [open, setOpen],
  );

  const handleLayoutChanged = useCallback(
    (_layout, meta) => {
      // Commit point for a drag: the pointer-up layout is authoritative even
      // when the observer has not delivered yet.
      const width = Math.round(panelRef.current?.getSize().inPixels ?? 0);

      if (!width) return;

      lastWidth.current = width;
      wrapperRef.current?.style.setProperty("--sidebar-width", `${width}px`);

      if (!meta.isUserInteraction) return;

      if (width >= COLLAPSE_THRESHOLD) {
        lastExpandedWidth.current = `${width}px`;
      }

      const nextOpen = width >= COLLAPSE_THRESHOLD;

      if (nextOpen !== open) {
        skipOpenEffect.current = true;
        setOpen(nextOpen);
      }
    },
    [open, setOpen, panelRef],
  );

  useEffect(() => {
    const element = wrapperRef.current;

    if (!element) return;

    // `Panel`'s `onResize` does not fire for pointer drags in v4.14, so the
    // rendered width drives the continuous updates while dragging.
    const observer = new ResizeObserver(([entry]) => {
      handleWidthChange(Math.round(entry.contentRect.width));
    });

    observer.observe(element);

    return () => observer.disconnect();
  }, [handleWidthChange]);

  useEffect(() => {
    const stopDragging = () => {
      if (!isDragging.current) return;

      isDragging.current = false;

      // A drag that ends collapsed must restore the width from before the
      // drag, not the last intermediate width above the threshold.
      if (
        lastWidth.current < COLLAPSE_THRESHOLD &&
        dragStartWidth.current >= COLLAPSE_THRESHOLD
      ) {
        lastExpandedWidth.current = `${dragStartWidth.current}px`;
      }
    };

    window.addEventListener("pointerup", stopDragging);
    window.addEventListener("pointercancel", stopDragging);

    return () => {
      window.removeEventListener("pointerup", stopDragging);
      window.removeEventListener("pointercancel", stopDragging);
    };
  }, []);

  useEffect(() => {
    if (isMobile) return;

    if (skipOpenEffect.current) {
      skipOpenEffect.current = false;
      return;
    }

    panelRef.current?.resize(
      open ? lastExpandedWidth.current : SIDEBAR_WIDTH_COLLAPSED,
    );
  }, [open, isMobile, panelRef]);

  const contextValue = { resizeSidebar };

  if (isMobile) {
    return (
      <ResizableSidebarContext.Provider value={contextValue}>
        {sidebar}
        {children}
      </ResizableSidebarContext.Provider>
    );
  }

  return (
    <ResizableSidebarContext.Provider value={contextValue}>
      <ResizablePanelGroup
        orientation="horizontal"
        className="h-svh w-full"
        data-sidebar-resizable="true"
        onLayoutChanged={handleLayoutChanged}
      >
        <ResizablePanel
          id="sidebar"
          defaultSize={SIDEBAR_WIDTH}
          minSize="4rem"
          maxSize={SIDEBAR_WIDTH}
          collapsedSize={SIDEBAR_WIDTH_COLLAPSED}
          collapsible
          panelRef={panelRef}
          className="min-w-0"
        >
          <div
            ref={wrapperRef}
            className="h-full"
            style={{ "--sidebar-width": SIDEBAR_WIDTH }}
          >
            {sidebar}
          </div>
        </ResizablePanel>

        <ResizableHandle
          withHandle
          onPointerDown={() => {
            isDragging.current = true;
            dragStartWidth.current = Math.round(
              panelRef.current?.getSize().inPixels ?? lastWidth.current,
            );
          }}
          className="z-20 w-px bg-transparent after:w-4 [&>div]:bg-muted-foreground/50 [&>div]:opacity-0 [&>div]:transition-opacity [&>div]:duration-150 hover:[&>div]:opacity-100 focus-visible:[&>div]:opacity-100 data-[separator=active]:[&>div]:opacity-100"
        />

        <ResizablePanel id="content" className="min-w-0">
          {children}
        </ResizablePanel>
      </ResizablePanelGroup>
    </ResizableSidebarContext.Provider>
  );
}

function ResizableSidebarTrigger({ onClick, ...props }) {
  const { open, isMobile } = useSidebar();
  const { resizeSidebar } = useResizableSidebar();

  return (
    <SidebarTrigger
      {...props}
      onClick={(event) => {
        onClick?.(event);

        if (!isMobile) {
          resizeSidebar(!open);
        }
      }}
    />
  );
}

export { ResizableSidebarLayout, ResizableSidebarTrigger };
