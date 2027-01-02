#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const VERSION_PATH = join(root, "VERSION.json");
const CHANGELOG_PATH = join(root, "CHANGELOG.md");
const LOCK_PATH = join(root, "package-lock.json");
const BACKEND_VERSION_PATH = join(root, "apps/backend/priv/repo/VERSION.json");

const TYPE_TITLES = {
  added: "Added",
  changed: "Changed",
  fixed: "Fixed",
  removed: "Removed",
  security: "Security",
};
const TYPE_ORDER = ["added", "changed", "fixed", "removed", "security"];

const args = process.argv.slice(2);
const VALUE_OPTIONS = new Set(["notes", "notes-file", "title"]);
const flags = new Set();
const options = {};
const positional = [];
for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (!arg.startsWith("--")) {
    positional.push(arg);
    continue;
  }
  const eq = arg.indexOf("=");
  const name = eq === -1 ? arg.slice(2) : arg.slice(2, eq);
  if (VALUE_OPTIONS.has(name)) {
    options[name] = eq === -1 ? args[++i] : arg.slice(eq + 1);
  } else {
    flags.add(`--${name}`);
  }
}
const option = (name) => options[name] ?? null;

function usage(code) {
  console.log(`Usage: node scripts/release.mjs <major|minor|patch|x.y.z> [options]

Options:
  --notes "text"       Changelog bullets, one per line (use \n for several);
                       prefix a bullet with "type:" (added|changed|fixed|removed|security)
  --notes-file <path>  Read bullets from a file (default: stdin when piped)
  --title "text"       Release title shown in VERSION.json and CHANGELOG.md
  --no-tag             Skip creating the git tag
  --dry-run            Print what would change without writing or committing
  --force              Allow a dirty working tree
`);
  process.exit(code);
}

if (flags.has("--help") || flags.has("-h")) usage(0);

const bump = positional[0];
if (!bump || positional.length > 1) usage(1);

if (!existsSync(VERSION_PATH)) {
  console.error(`VERSION.json not found at ${VERSION_PATH}`);
  process.exit(1);
}

const versionFile = JSON.parse(readFileSync(VERSION_PATH, "utf8"));
const current = versionFile.current;

function parseSemver(version) {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version || "");
  return match ? match.slice(1).map(Number) : null;
}

function compareSemver(a, b) {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  if (!pa || !pb) return null;
  for (let i = 0; i < 3; i += 1) {
    if (pa[i] !== pb[i]) return pa[i] - pb[i];
  }
  return 0;
}

const next =
  bump === "major" || bump === "minor" || bump === "patch"
    ? bumpVersion(current, bump)
    : bump;

function bumpVersion(version, kind) {
  const parts = parseSemver(version);
  if (!parts) throw new Error(`Current version "${version}" is not semver x.y.z`);
  const [major, minor, patch] = parts;
  if (kind === "major") return `${major + 1}.0.0`;
  if (kind === "minor") return `${major}.${minor + 1}.0`;
  return `${major}.${minor}.${patch + 1}`;
}

if (!parseSemver(next)) {
  console.error(`Invalid version "${next}". Use major, minor, patch or x.y.z.`);
  process.exit(1);
}
if (compareSemver(next, current) <= 0) {
  console.error(`Version ${next} must be greater than current ${current}.`);
  process.exit(1);
}
if (versionFile.releases.some((release) => release.version === next)) {
  console.error(`Version ${next} already exists in VERSION.json.`);
  process.exit(1);
}

function readNotes() {
  const inline = option("notes");
  const file = option("notes-file");
  let raw = inline;
  if (raw == null && file) raw = readFileSync(file, "utf8");
  if (raw == null && !process.stdin.isTTY) raw = readFileSync(0, "utf8");
  if (raw == null) {
    console.error("Provide changelog bullets with --notes, --notes-file or stdin.");
    process.exit(1);
  }
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.replace(/^[-*]\s+/, ""))
    .map((line) => {
      const typed = /^(added|changed|fixed|removed|security):\s+(.+)$/i.exec(line);
      return typed
        ? { type: typed[1].toLowerCase(), text: typed[2] }
        : { type: "added", text: line };
    });
}

const notes = readNotes();
const date = new Date().toISOString().slice(0, 10);

function renderChangelog(file) {
  const lines = ["# Changelog", "", `All notable changes to ${file.codename || "this project"} are documented in \`VERSION.json\`; this file is generated from it.`, "", "## [Unreleased]", ""];
  for (const release of file.releases) {
    lines.push(`## [${release.version}] - ${release.date}`, "");
    if (release.title) lines.push(`### ${release.title}`, "");
    const grouped = new Map();
    for (const change of release.changes || []) {
      const type = TYPE_TITLES[change.type] ? change.type : "added";
      if (!grouped.has(type)) grouped.set(type, []);
      grouped.get(type).push(change.text);
    }
    for (const type of TYPE_ORDER) {
      const items = grouped.get(type);
      if (!items?.length) continue;
      lines.push(`### ${TYPE_TITLES[type]}`, "");
      for (const item of items) lines.push(`- ${item}`);
      lines.push("");
    }
  }
  return `${lines.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd()}\n`;
}

function jsonWithVersion(path, version) {
  const data = JSON.parse(readFileSync(path, "utf8"));
  data.version = version;
  return `${JSON.stringify(data, null, 2)}\n`;
}

if (!existsSync(LOCK_PATH)) {
  console.error(`package-lock.json not found at ${LOCK_PATH}`);
  process.exit(1);
}

// docs/package.json is not an npm workspace, so it is versioned but not locked.
const packageFiles = ["package.json", "apps/web/package.json", "apps/pay/package.json"]
  .map((rel) => join(root, rel))
  .filter((path) => existsSync(path));

const nextVersionFile = {
  ...versionFile,
  current: next,
  releases: [
    ...[next, ...versionFile.releases.map((release) => release.version)].map(
      (version, index) => {
        const url = githubReleaseUrl(version);
        const base =
          index === 0
            ? { version: next, date, title: option("title") || "", changes: notes }
            : versionFile.releases[index - 1];
        return url ? { ...base, url } : base;
      },
    ),
  ],
};

function syncLockfile(version) {
  const lock = JSON.parse(readFileSync(LOCK_PATH, "utf8"));
  lock.version = version;
  if (lock.packages?.[""]) lock.packages[""].version = version;
  for (const [key, entry] of Object.entries(lock.packages || {})) {
    if (/^apps\/(web|pay)$/.test(key) && entry) entry.version = version;
  }
  return `${JSON.stringify(lock, null, 2)}\n`;
}

const { schema, current: _current, codename, releases } = nextVersionFile;
const backendVersion = {
  schema,
  current: next,
  codename,
  releases,
  source:
    "Copy of the repository root VERSION.json; regenerated by scripts/release.mjs. Do not edit by hand.",
};

const writes = new Map([
  [VERSION_PATH, `${JSON.stringify(nextVersionFile, null, 2)}\n`],
  [BACKEND_VERSION_PATH, `${JSON.stringify(backendVersion, null, 2)}\n`],
  [CHANGELOG_PATH, renderChangelog(nextVersionFile)],
  ...packageFiles.map((path) => [path, jsonWithVersion(path, next)]),
  [LOCK_PATH, syncLockfile(next)],
]);

const dryRun = flags.has("--dry-run");
const tag = `v${next}`;
const git = (gitArgs) => execFileSync("git", gitArgs, { cwd: root, encoding: "utf8" }).trim();

// GitHub release page URL for a version, derived from the origin remote.
// Returns null for non-GitHub remotes or when git is unavailable.
function githubReleaseUrl(version) {
  let remote;
  try {
    remote = execFileSync("git", ["remote", "get-url", "origin"], {
      cwd: root,
      encoding: "utf8",
    }).trim();
  } catch {
    return null;
  }
  const match = /^(?:git@github\.com:|https:\/\/github\.com\/)([^/]+)\/([^/]+?)(?:\.git)?$/.exec(
    remote.trim(),
  );
  if (!match) return null;
  const [, owner, repo] = match;
  return `https://github.com/${owner}/${repo}/releases/tag/v${version}`;
}

console.log(`${dryRun ? "[dry-run] " : ""}Release ${current} -> ${next} (${date})`);
for (const change of notes) console.log(`  - [${change.type}] ${change.text}`);

if (!dryRun) {
  const dirty = git(["status", "--porcelain"])
    .split("\n")
    .filter(Boolean)
    .map((line) => line.slice(3));
  if (dirty.length && !flags.has("--force")) {
    console.error("Working tree is not clean. Commit or stash changes first, or pass --force.");
    console.error(dirty.join("\n"));
    process.exit(1);
  }

  for (const [path, content] of writes) writeFileSync(path, content);

  const files = [...writes.keys()].map((path) => path.slice(root.length + 1));
  git(["add", "--", ...new Set(files)]);
  git(["commit", "-m", `release: ${next}`]);
  console.log(`Committed release ${next}`);

  if (!flags.has("--no-tag")) {
    if (git(["tag", "--list", tag])) {
      console.error(`Tag ${tag} already exists; not tagging.`);
    } else {
      git(["tag", "-a", tag, "-m", `Release ${next}`]);
      console.log(`Tagged ${tag}`);
    }
  }
} else {
  for (const path of writes.keys()) console.log(`  write ${path.slice(root.length + 1)}`);
  console.log(`  git commit "release: ${next}" && git tag -a ${tag}`);
}
