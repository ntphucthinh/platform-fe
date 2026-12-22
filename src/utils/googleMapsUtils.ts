export function isGoogleMapsShortUrl(raw?: string | null): boolean {
  if (!raw) return false;
  try {
    const url = new URL(raw.trim());
    return url.protocol === "https:" && !url.username && !url.password && !url.port &&
      (url.hostname === "maps.app.goo.gl" || (url.hostname === "goo.gl" && url.pathname.startsWith("/maps/")));
  } catch { return false; }
}
