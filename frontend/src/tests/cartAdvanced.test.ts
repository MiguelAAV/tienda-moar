import { describe, it, expect } from 'vitest'
import { deserializarCarrito, serializarCarrito, validarIncrementoStock } from '../utils/cartStock'

describe('Módulo Avanzado de Carrito: Control de Stock y Persistencia Real (CP42, CP43 - R.13, R.28)', () => {
  it('CP42-A: Permite agregar unidades sin superar el stock disponible en bodega', () => {
    const res = validarIncrementoStock(0, 5, 3, 'Samsung S24 Ultra')
    expect(res.permitido).toBe(true)
    expect(res.nuevaCantidad).toBe(3)
  })

  it('CP42-B: Rechaza agregar unidades si superan el stock máximo y emite alerta amigable', () => {
    const resExceso = validarIncrementoStock(4, 5, 2, 'Samsung S24 Ultra')
    expect(resExceso.permitido).toBe(false)
    expect(resExceso.nuevaCantidad).toBe(4)
    expect(resExceso.mensaje).toContain('Has alcanzado el límite de stock disponible (5 unidades)')
  })

  it('CP43: Serializa y restaura el estado del carrito desde LocalStorage con tolerancia a errores', () => {
    type CartMockState = {
      items: Record<number, { product: { id: number; nombre: string; precioNum: number }; qty: number }>
    }
    const estado: CartMockState = {
      items: {
        1: { product: { id: 1, nombre: 'iPhone 16 Pro Max', precioNum: 1499990 }, qty: 1 },
        2: { product: { id: 2, nombre: 'Xiaomi Redmi 14C', precioNum: 179990 }, qty: 2 },
      },
    }

    const raw = serializarCarrito(estado)
    const restaurado = deserializarCarrito<CartMockState>(raw, { items: {} })
    expect(Object.keys(restaurado.items)).toHaveLength(2)
    expect(restaurado.items[1].product.nombre).toBe('iPhone 16 Pro Max')
    expect(restaurado.items[2].qty).toBe(2)

    const fallbackCorrupto = deserializarCarrito<CartMockState>('{json-invalido', { items: {} })
    expect(fallbackCorrupto.items).toEqual({})
  })
})
