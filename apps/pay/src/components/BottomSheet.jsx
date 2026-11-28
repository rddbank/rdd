import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from "react";

function prefersReducedMotion() {
	return (
		typeof window !== "undefined" &&
		window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
	);
}

// HIG-style resizable sheet with two detents: medium and large. The sheet
// opens at the medium height, the grabber resizes it (tap cycles the
// detents), scrolling its content expands it, and a downward swipe from the
// smallest detent dismisses it. Large keeps a strip of the presenter visible
// above the sheet, like an iPhone sheet at the large detent.
const LARGE_TOP_GAP = 56;
const DEFAULT_MEDIUM_HEIGHT = 488;
// A gesture shorter than this is treated as a tap, not a drag.
const DRAG_SLOP = 2;
// Drag down far enough and the sheet dismisses; below that it snaps back.
const DISMISS_DISTANCE = 96;
// Velocity that dismisses regardless of distance — a quick flick (px/ms).
const DISMISS_VELOCITY = 0.55;
// A gesture shorter than this is treated as a tap, not a flick.
const MIN_FLICK_MS = 60;

// CSS-only bottom sheet shell: backdrop fade + slide-up, no animation
// library. Keeps the paper bundle free of framer-motion.
//
// Mount/entered flags sync during render (documented React pattern) and
// all timers live in callbacks, so no effect sets state synchronously.
export default function BottomSheet({
	open,
	onClose = () => {},
	label,
	children,
	className = "",
	mediumHeight = DEFAULT_MEDIUM_HEIGHT,
	expandLabel = "Expand sheet",
	collapseLabel = "Collapse sheet",
}) {
	const [mounted, setMounted] = useState(open);
	const [entered, setEntered] = useState(false);
	const [detent, setDetent] = useState("medium");
	const [dragging, setDragging] = useState(false);
	const [viewportHeight, setViewportHeight] = useState(() =>
		typeof window === "undefined"
			? 0
			: Math.round(window.visualViewport?.height ?? window.innerHeight),
	);
	const reduced = prefersReducedMotion();

	// Live drag values are written straight to the DOM node so a moving
	// finger never triggers a React render per pointermove.
	const overlayRef = useRef(null);
	const sheetRef = useRef(null);
	const detentRef = useRef("medium");
	const pointerIdRef = useRef(null);
	const startYRef = useRef(0);
	const lastDeltaRef = useRef(0);
	const startTimeRef = useRef(0);
	const startHeightRef = useRef(0);
	const startDetentRef = useRef("medium");
	const dragOffsetRef = useRef(0);
	const dragHeightRef = useRef(0);
	const draggingRef = useRef(false);
	const didDragRef = useRef(false);

	const largeHeight = Math.max(0, viewportHeight - LARGE_TOP_GAP);
	const mediumDetentHeight = Math.min(mediumHeight, largeHeight);
	const expanded = detent === "large";
	const restingHeight = expanded ? largeHeight : mediumDetentHeight;

	const changeDetent = useCallback((next) => {
		detentRef.current = next;
		setDetent(next);
	}, []);

	// The sheet reads its live size from two custom properties. React owns
	// the constant `height`/`transform` declarations, while a gesture writes
	// only the variables, so a mid-gesture render cannot snap the sheet back.
	const setDragOffset = useCallback((value) => {
		dragOffsetRef.current = value;
		const node = sheetRef.current;
		if (node) node.style.setProperty("--sheet-offset", `${value}px`);
	}, []);

	const setDragHeight = useCallback((value) => {
		dragHeightRef.current = value;
		const node = sheetRef.current;
		if (node) node.style.setProperty("--sheet-height", `${Math.round(value)}px`);
	}, []);

	// Clears gesture state and hands transitions back to the CSS classes.
	const resetDrag = useCallback(() => {
		pointerIdRef.current = null;
		draggingRef.current = false;
		dragOffsetRef.current = 0;
		const node = sheetRef.current;
		if (node) node.style.transition = "";
	}, []);

	const onHandlePointerDown = useCallback((event) => {
		// Ignore secondary buttons so a right-click never starts a drag.
		if (event.pointerType === "mouse" && event.button !== 0) return;
		const node = sheetRef.current;
		if (!node) return;
		pointerIdRef.current = event.pointerId;
		startYRef.current = event.clientY;
		lastDeltaRef.current = 0;
		startTimeRef.current = performance.now();
		startDetentRef.current = detentRef.current;
		startHeightRef.current = node.getBoundingClientRect().height;
		dragHeightRef.current = startHeightRef.current;
		dragOffsetRef.current = 0;
		draggingRef.current = false;
		didDragRef.current = false;
		node.style.transition = "none";
		event.currentTarget.setPointerCapture?.(event.pointerId);
	}, []);

	const onHandlePointerMove = useCallback(
		(event) => {
			if (pointerIdRef.current !== event.pointerId) return;
			const delta = event.clientY - startYRef.current;
			lastDeltaRef.current = delta;
			if (!draggingRef.current && Math.abs(delta) > DRAG_SLOP) {
				draggingRef.current = true;
				didDragRef.current = true;
				setDragging(true);
			}
			if (!draggingRef.current) return;

			if (startDetentRef.current === "large") {
				// Shrink toward medium; anything past medium becomes the
				// dismiss pull with a little resistance.
				const height = Math.min(
					largeHeight,
					Math.max(mediumDetentHeight, startHeightRef.current - delta),
				);
				const overshoot = Math.max(
					0,
					delta - (startHeightRef.current - mediumDetentHeight),
				);
				setDragHeight(height);
				setDragOffset(overshoot > 0 ? overshoot * 0.85 : 0);
				return;
			}

			if (delta < 0) {
				// Pulling up grows the sheet toward the large detent.
				const height = Math.min(
					largeHeight,
					Math.max(mediumDetentHeight, startHeightRef.current - delta),
				);
				setDragHeight(height);
				setDragOffset(0);
				return;
			}

			// Already at medium: a downward pull moves the whole sheet.
			const beyond = Math.max(0, delta - DISMISS_DISTANCE);
			setDragHeight(mediumDetentHeight);
			setDragOffset(delta + beyond * 0.15);
		},
		[largeHeight, mediumDetentHeight, setDragHeight, setDragOffset],
	);

	const endDrag = useCallback(
		(event) => {
			if (pointerIdRef.current !== event.pointerId) return;
			pointerIdRef.current = null;
			event.currentTarget.releasePointerCapture?.(event.pointerId);

			const node = sheetRef.current;
			if (!draggingRef.current) {
				// A tap: let the click handler cycle the detents.
				if (node) node.style.transition = "";
				return;
			}
			draggingRef.current = false;
			if (node) node.style.transition = "";
			setDragging(false);

			const offset = dragOffsetRef.current;
			const height = dragHeightRef.current;
			const elapsed = performance.now() - startTimeRef.current;
			// Velocity is only trusted for a gesture that actually lasted a
			// moment. Without this floor, an instant tap-and-release divides a
			// real distance by ~1ms and reads as an enormous flick velocity.
			const velocity =
				elapsed >= MIN_FLICK_MS ? lastDeltaRef.current / elapsed : 0;
			const midpoint = (mediumDetentHeight + largeHeight) / 2;

			// Let a subsequent click be swallowed even if the pointer ended
			// outside the grabber and no click event arrives.
			window.setTimeout(() => {
				didDragRef.current = false;
			}, 0);

			if (offset > DISMISS_DISTANCE || (velocity > DISMISS_VELOCITY && offset > 0)) {
				changeDetent("medium");
				onClose();
				return;
			}

			if (startDetentRef.current === "large") {
				changeDetent(
					height < midpoint || velocity > DISMISS_VELOCITY ? "medium" : "large",
				);
				return;
			}

			changeDetent(
				height > midpoint || velocity < -DISMISS_VELOCITY ? "large" : "medium",
			);
		},
		[
			changeDetent,
			largeHeight,
			mediumDetentHeight,
			onClose,
		],
	);

	const onGrabberClick = useCallback(() => {
		if (didDragRef.current) return;
		changeDetent(detentRef.current === "large" ? "medium" : "large");
	}, [changeDetent]);

	const onGrabberKeyDown = useCallback(
		(event) => {
			if (event.key === "ArrowUp") {
				event.preventDefault();
				changeDetent("large");
			} else if (event.key === "ArrowDown") {
				event.preventDefault();
				changeDetent("medium");
			}
		},
		[changeDetent],
	);

	// Park the sheet at its resting detent whenever it is not being dragged.
	// A layout effect keeps the first painted frame at the right height and
	// lets the CSS height/transform transition animate detent changes.
	useLayoutEffect(() => {
		const node = sheetRef.current;
		if (!node || !mounted || dragging) return;
		node.style.setProperty("--sheet-height", `${Math.round(restingHeight)}px`);
		node.style.setProperty("--sheet-offset", "0px");
	}, [mounted, dragging, restingHeight]);

	if (open && !mounted) setMounted(true);
	if (!open && entered) setEntered(false);
	// A drag in flight must not leave the sheet stranded if the parent closes
	// it mid-gesture. The gesture is ended in an effect below; no state is set
	// synchronously here.
	if (!open && dragging) setDragging(false);

	useEffect(() => {
		if (!mounted) return undefined;
		if (!open) {
			const timer = window.setTimeout(
				() => {
					setMounted(false);
					changeDetent("medium");
					resetDrag();
				},
				reduced ? 0 : 260,
			);
			return () => clearTimeout(timer);
		}
		let raf = 0;
		let timer = 0;
		if (reduced) {
			timer = window.setTimeout(() => setEntered(true), 0);
		} else {
			raf = requestAnimationFrame(() => {
				timer = window.setTimeout(() => setEntered(true), 20);
			});
		}
		return () => {
			cancelAnimationFrame(raf);
			clearTimeout(timer);
		};
	}, [open, mounted, reduced, changeDetent, resetDrag]);

	useEffect(() => {
		if (open) return;
		// Sheet is closed: drop any in-flight gesture so a stale pointer id or
		// offset cannot strand the panel on the next open.
		resetDrag();
	}, [open, resetDrag]);

	useEffect(() => {
		if (!open) return undefined;
		const onKeydown = (event) => {
			if (event.key === "Escape") onClose();
		};
		document.addEventListener("keydown", onKeydown);
		const prev = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			document.removeEventListener("keydown", onKeydown);
			document.body.style.overflow = prev;
		};
	}, [open, onClose]);

	// Keep the modal in the visual viewport. On iOS the virtual keyboard does
	// not resize the layout viewport, so a fixed inset-0 overlay would stay
	// behind it. The sheet caps itself to this box and the list shrinks.
	useLayoutEffect(() => {
		if (!open) return undefined;
		const overlay = overlayRef.current;
		if (!overlay) return undefined;
		const viewport = window.visualViewport;
		let frame = 0;
		const apply = () => {
			const height = Math.round(viewport?.height ?? window.innerHeight);
			const top = Math.round(viewport?.offsetTop ?? 0);
			overlay.style.height = `${height}px`;
			overlay.style.top = `${top}px`;
			setViewportHeight(height);
		};
		const sync = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(apply);
		};
		// Apply once before paint so reopening after the keyboard closed does
		// not start from a stale visual-viewport height.
		apply();
		window.addEventListener("resize", sync);
		viewport?.addEventListener("resize", sync);
		viewport?.addEventListener("scroll", sync);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("resize", sync);
			viewport?.removeEventListener("resize", sync);
			viewport?.removeEventListener("scroll", sync);
			overlay.style.height = "";
			overlay.style.top = "";
		};
	}, [open]);

	// HIG: a resizable sheet expands when people scroll its contents. While
	// at medium, the first scroll of the list promotes the sheet to large and
	// returns the list to the top so no rows are skipped.
	useEffect(() => {
		if (!open) return undefined;
		const sheet = sheetRef.current;
		if (!sheet) return undefined;
		const onScroll = (event) => {
			if (detentRef.current !== "medium") return;
			const target = event.target;
			if (!(target instanceof HTMLElement)) return;
			if (target.scrollTop <= 0) return;
			target.scrollTop = 0;
			if (largeHeight > mediumDetentHeight) changeDetent("large");
		};
		sheet.addEventListener("scroll", onScroll, true);
		return () => sheet.removeEventListener("scroll", onScroll, true);
	}, [open, changeDetent, largeHeight, mediumDetentHeight]);

	if (!mounted) return null;

	return (
		<div
			ref={overlayRef}
			className="fixed inset-x-0 top-0 z-[100] flex h-dvh items-end justify-center"
		>
			<div
				aria-hidden="true"
				onClick={onClose}
				className={`absolute inset-0 bg-black/60 transition-opacity duration-200 ${
					entered ? "opacity-100" : "opacity-0"
				}`}
			/>
			<div
				role="dialog"
				aria-modal="true"
				aria-label={label}
				data-detent={detent}
				ref={sheetRef}
				style={{
					height: "var(--sheet-height)",
					transform: "translateY(var(--sheet-offset))",
				}}
				className={`relative z-10 w-full max-h-full [padding-bottom:env(safe-area-inset-bottom)] ${
					dragging
						? ""
						: `transition-[height,transform,translate] ease-[cubic-bezier(0.32,0.72,0,1)] ${
								reduced ? "duration-0" : "duration-[260ms]"
							}`
				} ${entered ? "translate-y-0" : "translate-y-full"} ${className}`}
			>
				{/* HIG grabber: visible affordance for resizing the sheet. Tap
				    or activate it to cycle between medium and large; drag it in
				    either direction to resize. Keyboard users can also use the
				    Up/Down arrows, and Escape closes the sheet. */}
				<button
					type="button"
					aria-label={expanded ? collapseLabel : expandLabel}
					onPointerDown={onHandlePointerDown}
					onPointerMove={onHandlePointerMove}
					onPointerUp={endDrag}
					onPointerCancel={endDrag}
					onClick={onGrabberClick}
					onKeyDown={onGrabberKeyDown}
					className="absolute inset-x-0 top-0 z-10 flex cursor-grab touch-none justify-center rounded-t-3xl pt-1.5 pb-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-inset active:cursor-grabbing"
				>
					<span className="pointer-events-none h-[5px] w-9 rounded-full bg-white/30" />
				</button>
				{children}
			</div>
		</div>
	);
}
