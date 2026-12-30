import { SITE_CONFIG } from "./config";

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code = "API_ERROR") {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { includeCredentials?: boolean } = {}
): Promise<T> {
  const base = SITE_CONFIG.apiBaseUrl;
  if (!base) {
    throw new ApiError("Backend API URL is not configured (NEXT_PUBLIC_API_BASE_URL).", 0, "API_NOT_CONFIGURED");
  }

  const { includeCredentials = false, headers, ...rest } = options;
  const resp = await fetch(`${base}${path}`, {
    ...rest,
    credentials: includeCredentials ? "include" : "same-origin",
    headers: {
      ...(rest.body ? { "Content-Type": "application/json" } : {}),
      Accept: "application/json",
      ...headers
    }
  });

  const data = (await resp.json().catch(() => ({}))) as {
    ok?: boolean;
    error?: { code?: string; message?: string };
  } & T;

  if (!resp.ok || data.ok === false) {
    throw new ApiError(
      data?.error?.message || `Request failed (${resp.status})`,
      resp.status,
      data?.error?.code || "REQUEST_FAILED"
    );
  }
  return data;
}

/**
 * Authenticated CSV download via fetch() + Blob (avoids cross-origin window.open cookie blocking).
 */
export async function downloadProtectedCsv(path: string, fallbackFilename: string): Promise<void> {
  const base = SITE_CONFIG.apiBaseUrl;
  if (!base) throw new ApiError("API URL not configured.", 0, "API_NOT_CONFIGURED");

  const resp = await fetch(`${base}${path}`, {
    method: "GET",
    credentials: "include"
  });
  if (!resp.ok) {
    const err = (await resp.json().catch(() => ({}))) as { error?: { message?: string } };
    throw new ApiError(err?.error?.message || `Export failed (${resp.status})`, resp.status);
  }

  const disposition = resp.headers.get("Content-Disposition") || "";
  const match = disposition.match(/filename="([^"]+)"/);
  const filename = match?.[1] || fallbackFilename;
  const blob = await resp.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
