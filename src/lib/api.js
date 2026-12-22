// Base URL for the backend. Set VITE_API_URL per environment (see .env.example).
// Dev falls back to the local backend. Production with no value uses same-origin requests.
export const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? "http://localhost:5200" : "");

export const imageUrl = (filename) => {
  if (typeof filename !== "string" || !filename.trim()) return "";
  if (/^(https?:|data:|blob:)/i.test(filename) || filename.startsWith("/")) return filename;
  return `${API_BASE_URL}/images/${encodeURIComponent(filename)}`;
};

// Sends a request with the auth cookie and returns the parsed { success, message, data } body.
// Throws an Error whose message comes from the server, with `status` attached.
export async function apiRequest(path, { method = "GET", body } = {}) {
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    credentials: "include",
    headers: body !== undefined && !isFormData ? { "Content-Type": "application/json" } : undefined,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(payload?.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return payload;
}
