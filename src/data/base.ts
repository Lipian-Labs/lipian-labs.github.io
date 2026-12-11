// Addresses on the site that uses the shell: "/" for the website, "/erpcraft/" for a site served
// under it. Astro's BASE_URL has a closing slash or not depending on the configuration, so it is
// trimmed before the path is added.

/** The address of `path` under the site's base path; the site's home for an empty path. */
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, "");
  return `${base}/${path.replace(/^\/+/, "")}`;
}
