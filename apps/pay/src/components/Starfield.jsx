import { useEffect, useRef } from "react";
import { easeHyperbolic, easeHyperbolicOut } from "../lib/hyperbolicEase.js";

// Starfield background adapted from the site hero GlitterWrap.
// Same canvas engine, framer-motion free (matchMedia instead), lighter
// defaults for a full-page backdrop. All animated values are read fresh
// from refs each frame.
const SCROLL_MAX_BOOST = 3;

// The tunnel sequence: a short charge, then the jump — the particles stretch
// into long radial lines and the field thins out — and finally the tunnel
// settles back to its cruising pace.
const TUNNEL_STRETCH_MS = 1800;
const TUNNEL_SLOW_MS = 1000;
const TUNNEL_SPEED_PEAK = 4.5;
const TUNNEL_SPEED_REST = 3;
const TRAIL_BASE = 60;
const TRAIL_PEAK = 280;
const TRAIL_REST = 90;
// The share of the acceleration spent charging before the jump.
const TUNNEL_CHARGE_SHARE = 0.25;

function parseColor(input) {
	if (!input) return [255, 255, 255, 1];
	const s = input.trim();
	if (s.startsWith("#")) {
		let hex = s.slice(1);
		if (hex.length === 3) {
			hex = hex
				.split("")
				.map((c) => c + c)
				.join("");
		}
		const num = parseInt(hex, 16);
		return [(num >> 16) & 255, (num >> 8) & 255, num & 255, 1];
	}
	const m = s.match(/rgba?\(([^)]+)\)/i);
	if (m) {
		const parts = m[1].split(",").map((p) => parseFloat(p.trim()));
		return [
			parts[0] || 0,
			parts[1] || 0,
			parts[2] || 0,
			parts[3] == null ? 1 : parts[3],
		];
	}
	return [255, 255, 255, 1];
}

const DEFAULTS = {
	particleCount: 280,
	speed: 1,
	density: 51,
	starSize: 7,
	focalDepth: 13,
	glitterIntensity: 0,
	color1: "#ffffff",
	color2: "#ffffff",
	color3: "#ffffff",
	turbulence: 0,
	brightness: 100,
	trailAmount: 100,
	reverse: false,
	sequence: null,
	// Trails are on by default; the payment and success screens ask for
	// plain stars and pass false.
	trails: true,
	// The tunnel sequence is tunable: the dial kit writes these in.
	sequenceStretchMs: TUNNEL_STRETCH_MS,
	sequenceSlowMs: TUNNEL_SLOW_MS,
	sequenceSpeedPeak: TUNNEL_SPEED_PEAK,
	sequenceSpeedRest: TUNNEL_SPEED_REST,
	sequenceTrailBase: TRAIL_BASE,
	sequenceTrailPeak: TRAIL_PEAK,
	sequenceTrailRest: TRAIL_REST,
	sequenceVisiblePeak: 0.55,
	sequenceVisibleRest: 0.85,
	// The jump pulls the stars outward around the anchor. It is star
	// geometry only — no glow, no ring, no overlay.
	sequenceWarpPeak: 1.18,
	sequenceWarpRest: 1.02,
};

export default function Starfield(props) {
	const merged = { ...DEFAULTS, ...props };
	const shouldReduceMotion =
		typeof window !== "undefined" &&
		window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

	const containerRef = useRef(null);
	const canvasRef = useRef(null);
	const rafRef = useRef(null);
	const sizeRef = useRef({ w: 0, h: 0, dpr: 1 });
	const propsRef = useRef(merged);
	useEffect(() => {
		propsRef.current = merged;
	});
	const colorCacheRef = useRef({
		color1: "",
		color2: "",
		color3: "",
		parsed1: [255, 255, 255, 1],
		parsed2: [255, 255, 255, 1],
		parsed3: [255, 255, 255, 1],
	});
	const scrollBoostRef = useRef(1);
	const centerYRef = useRef(null);
	const prevScrollYRef = useRef(
		typeof window === "undefined" ? 0 : window.scrollY,
	);

	const getCachedColors = () => {
		const p = propsRef.current;
		const c = colorCacheRef.current;
		if (p.color1 !== c.color1) {
			c.color1 = p.color1;
			c.parsed1 = parseColor(p.color1);
		}
		if (p.color2 !== c.color2) {
			c.color2 = p.color2;
			c.parsed2 = parseColor(p.color2);
		}
		if (p.color3 !== c.color3) {
			c.color3 = p.color3;
			c.parsed3 = parseColor(p.color3);
		}
		return c;
	};

	useEffect(() => {
		const container = containerRef.current;
		const canvas = canvasRef.current;
		if (!container || !canvas) return undefined;
		const ctx = canvas.getContext("2d");
		if (!ctx) return undefined;

		const stars = [];
		let elapsed = 0;
		let lastT = performance.now();

		// What the frame is drawn with. The tunnel sequence writes into it
		// before every frame, so the change of speed and of the trail length
		// happens inside the animation instead of through a re-render.
		const frame = {
		reverse: false,
		speedBoost: 1,
		trailStretch: TRAIL_BASE,
		visibleRatio: 1,
		brightness: 1,
		warp: 1,
	};
		// The pace the particles actually move at: it follows the settings
		// instead of jumping to them.
		let pace = 0;
		// The trail stretches the same way, so the tunnel hands its tail
		// over to the still stars without a snap.
		let trail = 0;
		// Which drawing mode the last frame used: tunnel trails or plain
		// stars. A change clears the trail buffers before they wrap.
		let lastMode = null;

		const cfg = () => {
			const p = propsRef.current;
			return {
				reverse: frame.reverse,
				density: p.density,
				stepZ: p.speed * 0.0008 * scrollBoostRef.current * frame.speedBoost,
				focalDepth: p.focalDepth / 100,
				starScale: p.starSize * 0.15,
				turbulence: p.turbulence * 0.2,
				glitter: p.glitterIntensity * 0.1,
				brightness: Math.min(1, p.brightness / 100),
				trail: p.trailAmount / 100,
			};
		};

		const resetStar = (s, initial = false) => {
			const { density, reverse, focalDepth, glitter } = cfg();
			const angle = Math.random() * Math.PI * 2;
			const radius = (0.2 + Math.random() * 0.8) * (density / 15);
			s.x = Math.cos(angle) * radius;
			s.y = Math.sin(angle) * radius;
			if (reverse) {
				s.z = initial
					? focalDepth + Math.random() * (1 - focalDepth)
					: focalDepth;
			} else {
				s.z = initial ? Math.random() : 1.0;
			}
			s.seed = Math.random() * 1000;
			s.vmul = 0.6 + Math.random() * 0.8;
			s.colorIdx = Math.floor(Math.random() * 3);
			s.flashUntil = 0;
			s.trailStart = 0;
			s.trailLen = 0;
			s.nextFlash = elapsed + 1 + Math.random() * 4 * (1 / Math.max(0.0001, glitter));
			// A stable place on the visibility curve: the faster the tunnel
			// flies, the fewer of the particles are allowed to show. Drawn last
			// so the random sequence of the other fields stays untouched.
			s.rank = Math.random();
		};

		const makeStar = () => ({
			x: 0,
			y: 0,
			z: 0,
			seed: 0,
			rank: 0,
			vmul: 1,
			colorIdx: 0,
			flashUntil: 0,
			nextFlash: 0,
			trailStart: 0,
			trailLen: 0,
			trailX: new Float32Array(48),
			trailY: new Float32Array(48),
		});

		const syncCount = () => {
			const base = Math.max(1, Math.floor(propsRef.current.particleCount));
			const count = lowPower
				? Math.max(60, Math.round((base * sizeRef.current.w * sizeRef.current.h) / 1000000))
				: base;
			if (stars.length === count) return;
			if (stars.length > count) {
				stars.length = count;
			} else {
				while (stars.length < count) {
					const s = makeStar();
					resetStar(s, true);
					stars.push(s);
				}
			}
		};

		const resize = (entry) => {
			const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
			const cr = entry?.contentRect;
			const rectW =
				cr?.width ||
				container.clientWidth ||
				container.getBoundingClientRect().width;
			const rectH =
				cr?.height ||
				container.clientHeight ||
				container.getBoundingClientRect().height;
			const w = Math.max(1, Math.floor(rectW) || 600);
			const h = Math.max(1, Math.floor(rectH) || 400);

			lowPower = w * h < 650000;

			const prev = sizeRef.current;
			if (prev.w === w && prev.h === h && prev.dpr === dpr) return;

			sizeRef.current = { w, h, dpr };
			canvas.width = Math.floor(w * dpr);
			canvas.height = Math.floor(h * dpr);
			canvas.style.width = `${w}px`;
			canvas.style.height = `${h}px`;
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			ctx.clearRect(0, 0, w, h);
		};

		let lowPower = false;
		resize();
		syncCount();

		const updateCenter = () => {
			const anchor = propsRef.current.anchorRef?.current;
			const box = containerRef.current;
			if (!anchor || !box) {
				centerYRef.current = null;
				return;
			}
			const ar = anchor.getBoundingClientRect();
			const cr = box.getBoundingClientRect();
			centerYRef.current = ar.top + ar.height / 2 - cr.top;
		};
		updateCenter();

		const ro = new ResizeObserver((entries) => {
			resize(entries[0]);
			updateCenter();
		});
		ro.observe(container);
		window.addEventListener("scroll", updateCenter, { passive: true });

		/**
		 * The tunnel sequence of the pending screen.
		 *
		 * First the particles stretch out along a hyperbola and speed up to
		 * 2.5 times. Then the tunnel takes over: they keep flying deeper
		 * and slow down to a crawl.
		 */
		const sequenceState = () => {
			const p = propsRef.current;
			frame.reverse = p.reverse;
			frame.speedBoost = 1;
			frame.trailStretch = p.sequenceTrailBase;
			frame.visibleRatio = 1;
			frame.brightness = 1;
			frame.warp = 1;
			if (p.sequence !== "tunnel") return;

			const ms = elapsed * 1000;
			if (ms < p.sequenceStretchMs) {
				const t = ms / p.sequenceStretchMs;
				if (t < TUNNEL_CHARGE_SHARE) {
					// The charge: the field almost stops and draws in, the way
					// a jump winds up before it releases.
					const k = t / TUNNEL_CHARGE_SHARE;
					const charge = k * k * (3 - 2 * k);
					frame.speedBoost = 1 - 0.6 * charge;
					frame.trailStretch =
						p.sequenceTrailBase * (1 - 0.35 * charge);
					frame.warp = 1 - 0.06 * charge;
					return;
				}
				// The jump: the hyperbola pulls hard, the trail becomes a long
				// radial line and the field thins out to the brightest stars.
				const k = easeHyperbolic(
					(t - TUNNEL_CHARGE_SHARE) / (1 - TUNNEL_CHARGE_SHARE),
				);
				frame.speedBoost = 0.4 + (p.sequenceSpeedPeak - 0.4) * k;
				frame.trailStretch =
					p.sequenceTrailBase * 0.65 +
					(p.sequenceTrailPeak - p.sequenceTrailBase * 0.65) * k;
				frame.visibleRatio =
					1 - (1 - p.sequenceVisiblePeak) * k;
				frame.brightness = 1 + 0.25 * k;
				frame.warp = 0.94 + (p.sequenceWarpPeak - 0.94) * k;
				return;
			}
			// The tunnel keeps its direction: the particles fly deeper and
			// only the pace falls back to the resting speed.
			const k = easeHyperbolicOut(
				Math.min(1, (ms - p.sequenceStretchMs) / p.sequenceSlowMs),
			);
			frame.speedBoost =
				p.sequenceSpeedPeak - (p.sequenceSpeedPeak - p.sequenceSpeedRest) * k;
			frame.trailStretch =
				p.sequenceTrailPeak - (p.sequenceTrailPeak - p.sequenceTrailRest) * k;
			frame.visibleRatio =
				p.sequenceVisiblePeak -
				(p.sequenceVisiblePeak - p.sequenceVisibleRest) * k;
			frame.brightness = 1 + 0.25 * (1 - k);
			frame.warp =
				p.sequenceWarpPeak - (p.sequenceWarpPeak - p.sequenceWarpRest) * k;
		};

		const drawFrame = (deltaSec) => {
			sequenceState();
			const tunnel = propsRef.current.sequence === "tunnel";
			const trails = propsRef.current.trails !== false;
			// The tunnel remembers 40 trail samples, the plain field 12. Handing
			// one buffer to the other without clearing it wraps old points and
			// flashes a long line through the centre.
			const mode = `${tunnel ? "tunnel" : "plain"}:${trails ? "trail" : "no-trail"}`;
			if (lastMode !== null && lastMode !== mode) {
				for (let i = 0; i < stars.length; i++) {
					stars[i].trailStart = 0;
					stars[i].trailLen = 0;
				}
			}
			lastMode = mode;
			const warp = tunnel ? frame.warp : 1;
			const {
				reverse,
				stepZ,
				focalDepth,
				starScale,
				turbulence,
				glitter,
				brightness,
			} = cfg();

			syncCount();
			const colors = getCachedColors();
			const palette = [colors.parsed1, colors.parsed2, colors.parsed3];
			const rgbStrs = [
				`rgb(${palette[0][0]}, ${palette[0][1]}, ${palette[0][2]})`,
				`rgb(${palette[1][0]}, ${palette[1][1]}, ${palette[1][2]})`,
				`rgb(${palette[2][0]}, ${palette[2][1]}, ${palette[2][2]})`,
			];

			const { w, h } = sizeRef.current;
			const cx = w / 2;
			const cy = centerYRef.current ?? h / 2;
			const projScale = Math.min(w, h) * 0.9;
			// Every remembered point is stored un-warped; the warp is applied
			// once, here, so a whole trail follows the current pull.
			const warpX = (x) => cx + (x - cx) * warp;
			const warpY = (y) => cy + (y - cy) * warp;
			// A star that jumps farther than this in one frame has been reset
			// or the tab stalled; connecting the two points draws the long
			// streak that flashes through the tunnel.
			const maxJump = Math.min(w, h) * 0.5;
			const maxJump2 = maxJump * maxJump;

			const dt = Math.max(0.001, Math.min(0.1, deltaSec)) * 60;

			// The settings give the pace; the flow takes it up smoothly, so
			// handing the tunnel over to the payment speed does not snap.
			const glide = 1 - Math.exp(-Math.max(0.001, deltaSec) * 1.5);
			if (pace === 0) pace = stepZ;
			else pace += (stepZ - pace) * glide;
			if (trail === 0) trail = frame.trailStretch;
			else trail += (frame.trailStretch - trail) * glide;

			ctx.globalAlpha = 1;
			ctx.globalCompositeOperation = "source-over";
			ctx.clearRect(0, 0, w, h);
			ctx.globalCompositeOperation = "source-over";

			for (let i = 0; i < stars.length; i++) {
				const s = stars[i];

				const vz = pace * s.vmul * dt;
				if (reverse) {
					s.z += vz;
					if (s.z >= 1.0) {
						resetStar(s);
						continue;
					}
				} else {
					s.z -= vz;
					if (s.z <= focalDepth) {
						resetStar(s);
						continue;
					}
				}

				let tx = s.x;
				let ty = s.y;
				if (turbulence > 0) {
					const t = elapsed * 1.2 + s.seed;
					const amp = turbulence * (1 - s.z) * 0.25;
					tx += Math.sin(t + s.seed) * amp;
					ty += Math.cos(t * 1.13 + s.seed * 0.7) * amp;
				}

				const persp = focalDepth / Math.max(s.z, 0.0001);
				// The trail remembers the un-warped projection; the warp is
				// applied when it is drawn, so the whole line stretches with
				// the current frame instead of fanning out behind the star.
				const bx = cx + tx * persp * projScale;
				const by = cy + ty * persp * projScale;
				const sx = cx + (bx - cx) * warp;
				const sy = cy + (by - cy) * warp;

				if (
					!reverse &&
					(sx < -20 || sx > w + 20 || sy < -20 || sy > h + 20)
				) {
					resetStar(s);
					continue;
				}

				let flashMult = 1;
				if (glitter > 0) {
					if (elapsed >= s.nextFlash && s.flashUntil < elapsed) {
						s.flashUntil = elapsed + 0.04 + Math.random() * 0.07;
						s.nextFlash =
							elapsed + 1 + Math.random() * 4 * (1 / Math.max(0.0001, glitter));
					}
					if (elapsed <= s.flashUntil) {
						flashMult = 1 + 2.5 * glitter;
					}
				}

				const sizePersp = Math.min(
					2.5,
					(focalDepth / Math.max(s.z, 0.0001)) * 0.6,
				);
				const baseR = Math.max(0.25, starScale * (0.4 + sizePersp));
				const maxR = 1 + starScale * (tunnel ? 1.4 : 2.5);
				const r = Math.min(baseR * flashMult, maxR);

				const lifeT = reverse ? s.z : 1 - s.z;
				const fadeIn = reverse
					? Math.min(1, (s.z - focalDepth) / (1 - focalDepth) / 0.12)
					: 1;
				const a =
					Math.min(
						1,
						reverse ? 0.85 - lifeT * 0.6 : lifeT * 0.9 + 0.05,
					) *
					fadeIn *
					brightness *
					(flashMult > 1 ? 1 : 0.85);

				const lifeLeft = reverse
					? (1 - s.z) / (1 - focalDepth)
					: (s.z - focalDepth) / (1 - focalDepth);
				const dieFade = Math.min(1, lifeLeft * 5);
				// A star at the glass is the biggest and the hardest; in the
				// tunnel it fades earlier so it reads as a streak, not a slab.
				const nearFade = tunnel ? Math.min(1, lifeLeft * 3) : 1;
				const show = tunnel
					? Math.min(1, Math.max(0, (frame.visibleRatio - s.rank) / 0.15))
					: 1;
				const drawAlpha = Math.min(
					1,
					a * dieFade * show * frame.brightness * nearFade,
				);
				// Hidden particles still move and keep their trail history, but
				// they cost no strokes: at the jump peak nearly half the field
				// is faded out, and drawing it at alpha 0 was pure fill rate.
				const lit = drawAlpha > 0.02;

				const colStr = rgbStrs[s.colorIdx];
				// The longer the sequence stretches the trail, the more of it
				// shows and the brighter it burns. The cap matters: a star close
				// to the camera is already the widest, and letting the ribbon
				// grow at full rate makes it strobe from frame to frame. It is
				// a tunnel rule only — the other pages keep their old stroke.
				const stretch = tunnel
					? Math.min(trail / TRAIL_BASE, 4)
					: trail / TRAIL_BASE;
				// How many positions of the path a particle remembers. The jump
				// gets a shorter memory than before: the dots are small, and at
				// this pace the extra samples only cost fill rate.
				const cap = tunnel ? 24 : 12;
				// A trail is also limited in screen space: the speed already
				// makes it long, and an unbounded one reads as a smear.
				const trailLimit = tunnel
					? Math.min(trail, Math.min(w, h) * 0.42)
					: trail;
				if (tunnel) {
					ctx.lineCap = "round";
					ctx.lineJoin = "round";
				}

				if (lit && trails && r >= 0.8 && s.trailLen >= 2) {
					const n = s.trailLen;
					const t0 = s.trailStart;
					if (!lowPower) {
						ctx.strokeStyle = colStr;
						const strokeW = Math.max(0.4, r * 0.35 * stretch);
						ctx.lineWidth = tunnel ? Math.min(1.9, strokeW) : strokeW;
						if (tunnel) {
							// Two chunks instead of three: the tail still fades,
							// and the tunnel saves a third of its strokes.
							const parts = 2;
							const step = Math.max(1, Math.floor((n - 1) / parts));
							const baseAlpha = Math.min(
								0.42,
								drawAlpha * 0.28 * stretch,
							);
							for (let c = 0; c < parts; c++) {
								// A short trail has fewer points than parts: clamp
								// the slice, or its last chunk reads a stale slot
								// and draws a line across the screen.
								const start = Math.min(n - 1, c * step);
								const end = Math.min(
									n - 1,
									c === parts - 1 ? n - 1 : (c + 1) * step,
								);
								if (end <= start) continue;
								ctx.globalAlpha =
									baseAlpha * (0.25 + 0.75 * ((c + 1) / parts));
								ctx.beginPath();
								ctx.moveTo(
									warpX(s.trailX[(t0 + start) % cap]),
									warpY(s.trailY[(t0 + start) % cap]),
								);
								for (let j = start + 1; j <= end; j++) {
									const idx = (t0 + j) % cap;
									ctx.lineTo(warpX(s.trailX[idx]), warpY(s.trailY[idx]));
								}
								ctx.stroke();
							}
						} else {
							ctx.beginPath();
							ctx.moveTo(warpX(s.trailX[t0]), warpY(s.trailY[t0]));
							for (let j = 1; j < n; j++) {
								const idx = (t0 + j) % cap;
								ctx.lineTo(warpX(s.trailX[idx]), warpY(s.trailY[idx]));
							}
							ctx.globalAlpha = Math.min(1, drawAlpha * 0.28 * stretch);
							ctx.stroke();
						}
					}

					const th = (t0 + n - 1) % cap;
					ctx.globalAlpha = tunnel
						? Math.min(0.55, drawAlpha * 0.55 * stretch)
						: Math.min(1, drawAlpha * 0.55 * stretch);
					ctx.beginPath();
					ctx.moveTo(warpX(s.trailX[th]), warpY(s.trailY[th]));
					ctx.lineTo(sx, sy);
					ctx.stroke();
				}

				if (lit) {
					ctx.globalAlpha = drawAlpha;
					ctx.fillStyle = colStr;
					ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
				}
				if (lit && trails && !tunnel && stretch > 1.05 && s.trailLen >= 1) {
					// A stretched particle is a streak along its own path. The
					// tunnel already connects its head in the trail pass; this
					// extra thick stroke is only for the plain field.
					const prev = (s.trailStart + s.trailLen - 1) % cap;
					ctx.strokeStyle = colStr;
					ctx.lineWidth = r * 2;
					ctx.lineCap = "round";
					ctx.globalAlpha = drawAlpha;
					ctx.beginPath();
					ctx.moveTo(warpX(s.trailX[prev]), warpY(s.trailY[prev]));
					ctx.lineTo(sx, sy);
					ctx.stroke();
				}

				if (lit && flashMult > 1) {
					const rf = Math.min(r * 1.4, maxR * 1.4);
					ctx.globalAlpha = drawAlpha * 0.5;
					ctx.fillRect(sx - rf, sy - rf, rf * 2, rf * 2);
				}

				if (tunnel && s.trailLen > 0) {
					const last = (s.trailStart + s.trailLen - 1) % cap;
					const jx = bx - s.trailX[last];
					const jy = by - s.trailY[last];
					if (jx * jx + jy * jy > maxJump2) {
						// Start a new path at the new position instead of
						// bridging the gap.
						s.trailStart = 0;
						s.trailLen = 0;
					}
				}
				const wi = (s.trailStart + s.trailLen) % cap;
				s.trailX[wi] = bx;
				s.trailY[wi] = by;
				if (s.trailLen < cap) s.trailLen++;
				else s.trailStart = (s.trailStart + 1) % cap;
				// The trail may stretch as far as the sequence asks for.
				const limit = trailLimit * trailLimit;
				while (s.trailLen >= 2) {
					const head = (s.trailStart + s.trailLen - 1) % cap;
					const dx = s.trailX[head] - s.trailX[s.trailStart];
					const dy = s.trailY[head] - s.trailY[s.trailStart];
					if (dx * dx + dy * dy > limit) {
						s.trailStart = (s.trailStart + 1) % cap;
						s.trailLen--;
					} else break;
				}
			}

			ctx.globalAlpha = 1;
			ctx.globalCompositeOperation = "source-over";
			elapsed += Math.min(0.1, Math.max(0, deltaSec));
		};

		if (shouldReduceMotion) {
			for (let i = 0; i < 80; i++) drawFrame(1 / 60);
			return () => {
				ro.disconnect();
			};
		}

		const startLoop = () => {
			lastT = performance.now();
			const loop = (t) => {
				const deltaSec = (t - lastT) / 1000;
				lastT = t;

				const realDt = Math.max(0.001, Math.min(0.1, deltaSec));
				const y = window.scrollY;
				const vel = Math.abs(y - prevScrollYRef.current) / realDt;
				prevScrollYRef.current = y;
				const targetBoost =
					1 + Math.min(vel / 2000, 1) * (SCROLL_MAX_BOOST - 1);
				const k = 1 - Math.exp(-realDt * 10);
				scrollBoostRef.current +=
					(targetBoost - scrollBoostRef.current) * k;

				drawFrame(deltaSec);
				rafRef.current = requestAnimationFrame(loop);
			};
			rafRef.current = requestAnimationFrame(loop);
		};
		const stopLoop = () => {
			if (rafRef.current != null) {
				cancelAnimationFrame(rafRef.current);
				rafRef.current = null;
			}
		};

		// Pause the animation entirely when the backdrop scrolls out of view.
		const io = new IntersectionObserver(
			(entries) => {
				if (entries[0]?.isIntersecting) startLoop();
				else stopLoop();
			},
			{ threshold: 0.01 },
		);
		io.observe(container);

		return () => {
			stopLoop();
			ro.disconnect();
			window.removeEventListener("scroll", updateCenter);
			io.disconnect();
		};
	}, [shouldReduceMotion]);

	return (
		<div
			ref={containerRef}
			aria-hidden="true"
			style={{
				position: "absolute",
				inset: 0,
				width: "100%",
				height: "100%",
				padding: 0,
				margin: 0,
				boxSizing: "border-box",
				overflow: "hidden",
				pointerEvents: "none",
			}}
		>
			<canvas
				ref={canvasRef}
				style={{
					position: "absolute",
					inset: 0,
					width: "100%",
					height: "100%",
					display: "block",
				}}
			/>
		</div>
	);
}
