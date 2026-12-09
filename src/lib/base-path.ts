/** Sub-path the static site is served from (GitHub Pages project site: "/spanish-sayhi"). Empty at a domain root and in native builds. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Prefix a root-relative URL ("/icons/x.png") with the base path. Absolute and protocol-relative URLs pass through. */
export function withBase(path: string) {
  return path.startsWith("/") && !path.startsWith("//") ? `${BASE_PATH}${path}` : path;
}
