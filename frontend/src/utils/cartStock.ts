export interface ValidacionStockResult {
  permitido: boolean;
  nuevaCantidad: number;
  mensaje?: string;
}

/**
 * Verifica el límite máximo de stock antes de incrementar unidades en carrito (CP42).
 */
export function validarIncrementoStock(
  cantidadActual: number,
  stockDisponible: number | undefined,
  cantidadSolicitada = 1,
  nombreProducto = "este producto"
): ValidacionStockResult {
  if (cantidadSolicitada <= 0) {
    return {
      permitido: false,
      nuevaCantidad: cantidadActual,
      mensaje: "La cantidad debe ser mayor a 0.",
    };
  }

  const nuevaCantidad = cantidadActual + cantidadSolicitada;
  if (typeof stockDisponible === "number" && nuevaCantidad > stockDisponible) {
    return {
      permitido: false,
      nuevaCantidad: Math.min(stockDisponible, cantidadActual),
      mensaje: `Has alcanzado el límite de stock disponible (${stockDisponible} unidades) para ${nombreProducto}.`,
    };
  }

  return {
    permitido: true,
    nuevaCantidad,
  };
}

/**
 * Serializa el estado del carrito para persistencia segura en LocalStorage (CP43).
 */
export function serializarCarrito<T>(state: T): string {
  return JSON.stringify(state);
}

/**
 * Restaura el estado del carrito desde LocalStorage con tolerancia a JSON corrupto (CP43).
 */
export function deserializarCarrito<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}
