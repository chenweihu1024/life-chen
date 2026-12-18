import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { dirname, extname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { slug as githubSlug } from "github-slugger";

export const pitsRoot = fileURLToPath(new URL("../content/pits/", import.meta.url));
export const assetsRoot = fileURLToPath(new URL("../assets/", import.meta.url));

const MEDIA = new Map([
  [".mp4", "video/mp4"],
  [".m4v", "video/mp4"],
  [".webm", "video/webm"],
  [".ogv", "video/ogg"],
  [".ogg", "video/ogg"],
  [".mov", "video/quicktime"],
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".gif", "image/gif"],
  [".webp", "image/webp"],
  [".svg", "image/svg+xml"],
  [".avif", "image/avif"],
]);

function entrySlug(relPosix) {
  const without = relPosix.replace(/\.md$/i, "");
  return without
    .split("/")
    .map((part) => githubSlug(part))
    .join("/")
    .replace(/\/index$/, "");
}

function walkMarkdown(dir, acc) {
  for (const name of readdirSync(dir)) {
    if (name.startsWith(".") || name.startsWith("_")) continue;
    const full = join(dir, name);
    const info = statSync(full);
    if (info.isDirectory()) {
      walkMarkdown(full, acc);
      continue;
    }
    if (!name.endsWith(".md")) continue;
    const rel = relative(pitsRoot, full).split(sep).join("/");
    acc.push({ slug: entrySlug(rel), dir: dirname(full) });
  }
  return acc;
}

export function pitDirectories() {
  const map = new Map();
  if (!existsSync(pitsRoot)) return map;
  for (const entry of walkMarkdown(pitsRoot, [])) {
    map.set(entry.slug, entry.dir);
  }
  return map;
}

export function resolveAssetVideo(pathname) {
  const prefix = "/assets/";
  if (!pathname.startsWith(prefix)) return null;
  let rest = pathname.slice(prefix.length);
  if (!rest || rest.endsWith("/")) return null;
  try {
    rest = decodeURIComponent(rest);
  } catch {
    return null;
  }
  if (rest.split("/").some((part) => part === "" || part === "." || part === "..")) return null;
  const type = MEDIA.get(extname(rest).toLowerCase());
  if (!type || !type.startsWith("video/")) return null;
  const file = join(assetsRoot, ...rest.split("/"));
  const root = assetsRoot.endsWith(sep) ? assetsRoot : assetsRoot + sep;
  if (!file.startsWith(root) || !existsSync(file) || !statSync(file).isFile()) return null;
  return { file, type };
}

export function resolvePitMedia(pathname) {
  const prefix = "/pits/";
  if (!pathname.startsWith(prefix)) return null;
  let rest = pathname.slice(prefix.length);
  if (!rest || rest.endsWith("/")) return null;
  try {
    rest = decodeURIComponent(rest);
  } catch {
    return null;
  }
  const slash = rest.lastIndexOf("/");
  if (slash <= 0) return null;
  const id = rest.slice(0, slash);
  const name = rest.slice(slash + 1);
  if (!id || !name || name.includes("/") || id.split("/").some((part) => part === "" || part === "." || part === "..")) {
    return null;
  }
  const type = MEDIA.get(extname(name).toLowerCase());
  if (!type) return null;
  const dir = pitDirectories().get(id);
  if (!dir) return null;
  const file = join(dir, name);
  if (dirname(file) !== dir || !existsSync(file) || !statSync(file).isFile()) return null;
  return { file, type };
}

function walkVideos(dir, rel, acc) {
  if (!existsSync(dir)) return acc;
  for (const name of readdirSync(dir)) {
    if (name.startsWith(".")) continue;
    const full = join(dir, name);
    const info = statSync(full);
    const next = rel ? `${rel}/${name}` : name;
    if (info.isDirectory()) walkVideos(full, next, acc);
    else if (MEDIA.get(extname(name).toLowerCase())?.startsWith("video/")) acc.push(next);
  }
  return acc;
}

export function copyAssetVideos(outDir, base = "/") {
  const root = join(outDir, `${base}`.replace(/^\/+|\/+$/g, ""), "assets");
  for (const rel of walkVideos(assetsRoot, "", [])) {
    const dest = join(root, ...rel.split("/"));
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(join(assetsRoot, ...rel.split("/")), dest);
  }
}

export function copyPitMedia(outDir, base = "/") {
  const root = join(outDir, `${base}`.replace(/^\/+|\/+$/g, ""), "pits");
  for (const [slug, dir] of pitDirectories()) {
    for (const name of readdirSync(dir)) {
      const type = MEDIA.get(extname(name).toLowerCase());
      if (!type) continue;
      const src = join(dir, name);
      if (!statSync(src).isFile()) continue;
      const dest = join(root, ...slug.split("/"), name);
      mkdirSync(dirname(dest), { recursive: true });
      copyFileSync(src, dest);
    }
  }
}

export function pitMediaIntegration() {
  let outDir = fileURLToPath(new URL("../../dist/", import.meta.url));
  let base = "/";
  return {
    name: "pit-media",
    hooks: {
      "astro:config:done": ({ config }) => {
        outDir = fileURLToPath(config.outDir);
        base = config.base ?? "/";
      },
      "astro:build:done": () => {
        copyPitMedia(outDir, base);
        copyAssetVideos(outDir, base);
      },
    },
  };
}
