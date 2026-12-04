import { describe, it, expect } from 'vitest'
import { evaluarCupon } from '../utils/coupons'

describe('Módulo de Cupones y Descuentos (CP36, CP37 - R.21 / DEF-004)', () => {
  it('CP36-A: Aplica correctamente CUPON25 (25% descuento)', () => {
    const res = evaluarCupon('CUPON25', 100000)
    expect(res.exitoso).toBe(true)
    expect(res.descuento).toBe(25000)
    expect(res.total).toBe(75000)
  })

  it('CP36-B: DEF-004 Corregido - Acepta cupón válido ingresado en minúsculas (cupon50)', () => {
    const res = evaluarCupon('cupon50', 200000)
    expect(res.exitoso).toBe(true)
    expect(res.descuento).toBe(100000)
    expect(res.total).toBe(100000)
  })

  it('CP37-A: Rechaza cupón expirado (EXPIRADO10)', () => {
    const res = evaluarCupon('EXPIRADO10', 50000)
    expect(res.exitoso).toBe(false)
    expect(res.descuento).toBe(0)
    expect(res.total).toBe(50000)
    expect(res.mensaje).toBe('El cupón "EXPIRADO10" ha expirado.')
  })

  it('CP37-B: Rechaza cupón ficticio o vacío sin alterar subtotal', () => {
    const res = evaluarCupon('DESCUENTOFALSO99', 50000)
    expect(res.exitoso).toBe(false)
    expect(res.mensaje).toBe('El cupón "DESCUENTOFALSO99" es inválido o no existe.')

    const resVacio = evaluarCupon('   ', 50000)
    expect(resVacio.exitoso).toBe(false)
    expect(resVacio.mensaje).toBe('Debe ingresar un código de cupón.')
  })
})
