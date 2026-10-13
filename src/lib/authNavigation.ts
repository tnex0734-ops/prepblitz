export const AUTH_RETURN_KEY = "prepblitz_auth_return";

export function safeAuthDestination(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || /[\\\u0000-\u0020]/.test(value)) return "/";
  try {
    const url = new URL(value, "https://prepblitz.local");
    if (url.origin !== "https://prepblitz.local" || ["/auth", "/reset-password"].includes(url.pathname)) return "/";
    return url.pathname + url.search + url.hash;
  } catch {
    return "/";
  }
}

export function rememberAuthDestination(value: string) {
  try { sessionStorage.setItem(AUTH_RETURN_KEY, safeAuthDestination(value)); } catch {}
}

export function takeAuthDestination(fallback: string | null): string {
  try {
    const saved = sessionStorage.getItem(AUTH_RETURN_KEY);
    sessionStorage.removeItem(AUTH_RETURN_KEY);
    return safeAuthDestination(saved ?? fallback);
  } catch { return safeAuthDestination(fallback); }
}