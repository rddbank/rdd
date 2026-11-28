/**
 * Adds a string to every locale of a strings file.
 *
 * The file is edited as text, so the formatting of the rest of it stays
 * the way it was written.
 *
 * Run it with `node scripts/add-paper-string.mjs <file> <key> <value> [value...]`.
 */
import { readFileSync, writeFileSync } from "node:fs";

const [file, key, ...values] = process.argv.slice(2);
const source = readFileSync(file, "utf8");

// The locales of the paper prototype, in the order they appear.
const LOCALES = ["ru", "en", "es", "uk", "fr", "zh", "de", "it", "pt", "nl"];
if (values.length !== LOCALES.length) {
	throw new Error(`expected ${LOCALES.length} values, got ${values.length}`);
}

const pattern = /(\tpayAmount: "[^"]*",\r?\n)/g;
let index = 0;
const updated = source.replace(pattern, (match) => {
	const value = values[index];
	index += 1;
	const eol = match.endsWith("\r\n") ? "\r\n" : "\n";
	return `${match}\t${key}: ${JSON.stringify(value)},${eol}`;
});

if (index !== LOCALES.length) {
	throw new Error(`found ${index} locales, expected ${LOCALES.length}`);
}

writeFileSync(file, updated, "utf8");
console.log(`${file}: ${key} added to ${index} locales`);
