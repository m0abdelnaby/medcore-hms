export function normalizeDrfUrl(url: string | null, fallbackPath: string): string {
  if (!url) return fallbackPath;
  try {
    const parsed = new URL(url);
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return url.startsWith('/') ? url : `/${url}`;
  }
}
