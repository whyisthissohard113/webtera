const coverPaths = [
  { hostname: "media2.dev.to", prefix: "/dynamic/image/" },
  { hostname: "res.cloudinary.com", prefix: "/practicaldev/image/fetch/" },
];

export const devToCoverPatterns = coverPaths.map(({ hostname, prefix }) => ({
  protocol: "https" as const,
  hostname,
  port: "",
  pathname: `${prefix}**`,
  search: "",
}));

export function getDevToCover(value: unknown): string | undefined {
  if (typeof value !== "string") return;

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return;
  }

  if (
    url.protocol !== "https:" || url.port || url.username || url.password ||
    url.search || url.hash || /\.svg$/i.test(url.pathname)
  ) return;

  if (coverPaths.some(({ hostname, prefix }) =>
    url.hostname === hostname && url.pathname.startsWith(prefix) && url.pathname.length > prefix.length
  )) return url.href;
}
