export interface ValidacionCredenciales {
  valido: boolean;
  error?: string;
}

/**
 * Valida formato básico de credenciales en formulario de inicio de sesión (CP1, CP2, CP22).
 */
export function validarCredenciales(
  email: string,
  pass: string
): ValidacionCredenciales {
  if (!email || !email.trim()) {
    return { valido: false, error: "El email es obligatorio" };
  }
  if (!pass || !pass.trim()) {
    return { valido: false, error: "La contraseña es obligatoria" };
  }
  if (!email.includes("@") || !email.includes(".")) {
    return { valido: false, error: "Formato de email inválido" };
  }
  if (pass.length < 6) {
    return {
      valido: false,
      error: "La contraseña debe tener al menos 6 caracteres",
    };
  }
  return { valido: true };
}

/**
 * Determina la ruta destino tras autenticación según el rol RBAC (CP3, CP21).
 */
export function obtenerRutaPorRol(rol?: string | null): string {
  switch ((rol ?? "").toUpperCase()) {
    case "SUPER_ADMIN":
      return "/super-admin";
    case "ADMIN":
      return "/admin";
    case "CLIENTE":
      return "/";
    default:
      return "/login";
  }
}
