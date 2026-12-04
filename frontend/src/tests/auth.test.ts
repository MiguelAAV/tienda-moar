import { describe, it, expect } from 'vitest'
import { obtenerRutaPorRol, validarCredenciales } from '../utils/authUtils'

describe('Módulo Autenticación y Control de Acceso (CP1, CP2, CP3, CP21 - R.1, R.2)', () => {
  it('CP1: Credenciales válidas son aceptadas correctamente', () => {
    const res = validarCredenciales('cliente@tiendamoar.cl', 'password123')
    expect(res.valido).toBe(true)
    expect(res.error).toBeUndefined()
  })

  it('CP2-A: Rechaza email vacío o espacios en blanco', () => {
    const res = validarCredenciales('   ', 'password123')
    expect(res.valido).toBe(false)
    expect(res.error).toBe('El email es obligatorio')
  })

  it('CP2-B: Rechaza formato de correo sin arroba o dominio', () => {
    const res = validarCredenciales('clienteinvalido.cl', 'password123')
    expect(res.valido).toBe(false)
    expect(res.error).toBe('Formato de email inválido')
  })

  it('CP2-C: Rechaza contraseña menor a 6 caracteres', () => {
    const res = validarCredenciales('admin@tiendamoar.cl', '123')
    expect(res.valido).toBe(false)
    expect(res.error).toBe('La contraseña debe tener al menos 6 caracteres')
  })

  it('CP3 & CP21: Redirección estricta según rol asignado usando ruta real del router', () => {
    expect(obtenerRutaPorRol('SUPER_ADMIN')).toBe('/super-admin')
    expect(obtenerRutaPorRol('ADMIN')).toBe('/admin')
    expect(obtenerRutaPorRol('CLIENTE')).toBe('/')
    expect(obtenerRutaPorRol('INVITADO_DESCONOCIDO')).toBe('/login')
  })
})
