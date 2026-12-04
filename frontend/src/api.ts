import { traducirErrorHttp } from "./utils/securityUtils";

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

const DEFAULT_TIMEOUT_MS = 8000;

export async function apiFetch(
  path: string,
  options: RequestInit & { timeoutMs?: number } = {}
) {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, ...fetchOptions } = options;
  const headers = new Headers(fetchOptions.headers || {});
  headers.set("Content-Type", "application/json");

  // Adjuntar token JWT si existe
  const token = localStorage.getItem("token");
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  // Mitigación DEF-006: Control de timeout y resiliencia ante caídas de red con AbortController
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...fetchOptions,
      headers,
      signal: fetchOptions.signal ?? controller.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new Error("Tiempo de espera agotado al conectar con el servidor. Intenta nuevamente.");
    }
    throw new Error("Error de comunicación con el servidor. Por favor, reintenta en unos momentos.");
  } finally {
    window.clearTimeout(timeoutId);
  }

  if (!res.ok) {
    const textError = await res.text();
    try {
      const parsed = JSON.parse(textError) as { message?: string };
      if (parsed.message) {
        throw new Error(parsed.message);
      }
    } catch (parseErr) {
      if (parseErr instanceof Error && parseErr.message !== textError && !textError.startsWith("{")) {
        // Ignorar error de parseo JSON cuando el body es texto plano
      } else if (parseErr instanceof Error && textError.startsWith("{")) {
        throw parseErr;
      }
    }
    throw new Error(traducirErrorHttp(res.status, textError).mensajeAmigable);
  }

  // No content (DELETE 204, etc.)
  if (res.status === 204) return null;

  // Manejar respuestas sin JSON
  const text = await res.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    // Por si algún endpoint devuelve texto plano
    return text as unknown;
  }
}
