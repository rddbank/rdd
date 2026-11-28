import { useEffect, useRef, useState } from "react";

// Live invoice countdown. Ticks once a second from `seconds`; when it
// reaches zero `onExpire` fires exactly once (the parent routes to the
// expired screen). The callback is read through a ref so a changing
// identity never restarts the timer.
export function useCountdown(seconds, onExpire) {
	const [left, setLeft] = useState(seconds);
	const expireRef = useRef(onExpire);
	useEffect(() => {
		expireRef.current = onExpire;
	}, [onExpire]);

	useEffect(() => {
		if (left <= 0) return undefined;
		const id = setTimeout(() => setLeft((s) => Math.max(0, s - 1)), 1000);
		return () => clearTimeout(id);
	}, [left]);

	useEffect(() => {
		if (left === 0) expireRef.current?.();
	}, [left]);

	return left;
}
