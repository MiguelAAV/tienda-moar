export interface Cupon {
  codigo: string;
  porcentaje: number;
  activo: boolean;
}

export const CUPONES_SISTEMA: Cupon[] = [
  { codigo: "CUPON25", porcentaje: 25, activo: true },
  { codigo: "CUPON50", porcentaje: 50, activo: true },
  { codigo: "EXPIRADO10", porcentaje: 10, activo: false },
];

export interface ResultadoCupon {
  exitoso: boolean;
  cupon: Cupon | null;
  descuento: number;
  total: number;
  mensaje: string;
}

/**
 * Evalúa y aplica cupones promocionales normalizando mayúsculas/minúsculas (CP36, CP37, DEF-004).
 */
export function evaluarCupon(
  codigoIngresado: string,
  montoSubtotal: number
): ResultadoCupon {
  const normalizado = (codigoIngresado ?? "").trim().toUpperCase();

  if (!normalizado) {
    return {
      exitoso: false,
      cupon: null,
      descuento: 0,
      total: montoSubtotal,
      mensaje: "Debe ingresar un código de cupón.",
    };
  }

  const found = CUPONES_SISTEMA.find((c) => c.codigo === normalizado);
  if (!found) {
    return {
      exitoso: false,
      cupon: null,
      descuento: 0,
      total: montoSubtotal,
      mensaje: `El cupón "${normalizado}" es inválido o no existe.`,
    };
  }

  if (!found.activo) {
    return {
      exitoso: false,
      cupon: null,
      descuento: 0,
      total: montoSubtotal,
      mensaje: `El cupón "${normalizado}" ha expirado.`,
    };
  }

  const descuento = Math.round(montoSubtotal * (found.porcentaje / 100));
  const total = Math.max(0, montoSubtotal - descuento);

  return {
    exitoso: true,
    cupon: found,
    descuento,
    total,
    mensaje: `Cupón ${found.codigo} aplicado correctamente (-${found.porcentaje}%).`,
  };
}
