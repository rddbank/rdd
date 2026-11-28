import { Buffer } from "buffer";

// @ton/core is CommonJS and reads the Node `Buffer` global; browsers have
// none, so the polyfill must land before any of its modules evaluate.
if (typeof globalThis.Buffer === "undefined") {
	globalThis.Buffer = Buffer;
}
