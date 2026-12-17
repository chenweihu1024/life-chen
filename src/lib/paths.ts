/** Prefix a site path with Astro's base, so GitHub Pages project sites still resolve. */
export function withBase(path: string) {
  const base = import.meta.env.BASE_URL;
  if (path === "/" || path === "") return base;
  return `${base}${path.replace(/^\//, "")}`;
}
