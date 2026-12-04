import { describe, it, expect } from 'vitest'
import { sanitizarQueryBusqueda, traducirErrorHttp } from '../utils/securityUtils'

describe('Módulo de Seguridad y Tolerancia a Fallos Real (CP44, CP46 - DAST & R.27)', () => {
  it('CP44-A: Detecta y neutraliza intento de Inyección SQL clásica en la barra de búsqueda', () => {
    const inputMalicioso = "' OR '1'='1"
    const resultado = sanitizarQueryBusqueda(inputMalicioso)

    expect(resultado.esSospechoso).toBe(true)
    expect(resultado.sanitizado).not.toContain("'")
    expect(resultado.sanitizado).toBe('OR 1=1')
  })

  it('CP44-B: Detecta y neutraliza vector de ataque Cross-Site Scripting (XSS)', () => {
    const inputXss = "<script>alert('pwned')</script>Samsung"
    const resultado = sanitizarQueryBusqueda(inputXss)

    expect(resultado.esSospechoso).toBe(true)
    expect(resultado.sanitizado).not.toContain('<script>')
    expect(resultado.sanitizado).toBe('Samsung')
  })

  it('CP46: Traduce caída del backend (503 / 403 / 400) a mensaje amigable sin bloquear la UI', () => {
    const respuestaFalla = traducirErrorHttp(503)
    expect(respuestaFalla.bloquearApp).toBe(false)
    expect(respuestaFalla.mensajeAmigable).toContain('Error de comunicación con el servidor')

    const respuesta403 = traducirErrorHttp(403)
    expect(respuesta403.bloquearApp).toBe(false)
    expect(respuesta403.mensajeAmigable).toContain('Acceso denegado')

    const respuesta400 = traducirErrorHttp(400, 'Dato inválido')
    expect(respuesta400.mensajeAmigable).toBe('Dato inválido')
  })
})
