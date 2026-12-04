export interface ResultadoSanitizacion {
  sanitizado: string;
  esSospechoso: boolean;
}

export interface ErrorHttpTraducido {
  mensajeAmigable: string;
  bloquearApp: boolean;
}

const PATRONES_INYECCION = [
  /'\s*OR\s*'\d+'='\d+/i,
  /--/,
  /<script\b[^>]*>([\s\S]*?)<\/script>/i,
  /DROP\s+TABLE/i,
  /UNION\s+SELECT/i,
];

/**
 * Neutraliza vectores XSS y caracteres delimitadores SQL en entradas de búsqueda (CP44).
 */
export function sanitizarQueryBusqueda(query: string): ResultadoSanitizacion {
  if (!query) return { sanitizado: "", esSospechoso: false };

  const esSospechoso = PATRONES_INYECCION.some((patron) => patron.test(query));

  const sanitizado = query
    .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gi, "")
    .replace(/<[^>]*>?/gm, "")
    .replace(/['";\\]/g, "")
    .trim();

  return { sanitizado, esSospechoso };
}

/**
 * Traduce códigos HTTP/errores de red a mensajes claros sin bloquear la aplicación (CP46 / DEF-006).
 */
export function traducirErrorHttp(
  status?: number,
  fallbackDetail?: string
): ErrorHttpTraducido {
  if (!status || status === 0 || status >= 500) {
    return {
      mensajeAmigable:
        "Error de comunicación con el servidor. Por favor, reintenta en unos momentos.",
      bloquearApp: false,
    };
  }
  if (status === 403) {
    return {
      mensajeAmigable:
        "Acceso denegado. No cuentas con permisos para esta acción.",
      bloquearApp: false,
    };
  }
  return {
    mensajeAmigable: fallbackDetail || `Error HTTP ${status}`,
    bloquearApp: false,
  };
}
