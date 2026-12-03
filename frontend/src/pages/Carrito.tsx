import { useState } from 'react'
import { useCart, type CartLine } from '../context/CartContext'
import { apiFetch } from '../api'
import { calcularSubtotal } from '../utils/cart'

const fmtCLP = (n: number) =>
  new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(n)

interface Cupon {
  codigo: string
  porcentaje: number
  activo: boolean
}

const CUPONES_SISTEMA: Cupon[] = [
  { codigo: 'CUPON25', porcentaje: 25, activo: true },
  { codigo: 'CUPON50', porcentaje: 50, activo: true },
  { codigo: 'EXPIRADO10', porcentaje: 10, activo: false },
]

// Tipos para la boleta que muestra el front
type BoletaItem = {
  productoNombre: string
  cantidad: number
  precioUnitario: number
  subtotal: number
}

type Boleta = {
  id: number
  fecha: string
  clienteNombre: string
  clienteEmail: string
  items: BoletaItem[]
  total: number
  descuentoAplicado?: number
  cuponCodigo?: string
}

export default function Carrito() {
  const { state, add, removeOne, removeLine, clear } = useCart()
  const lines = Object.values(state.items)

  const [boleta, setBoleta] = useState<Boleta | null>(null)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [stockWarning, setStockWarning] = useState<string | null>(null)

  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<Cupon | null>(null)
  const [couponError, setCouponError] = useState<string | null>(null)
  const [couponSuccess, setCouponSuccess] = useState<string | null>(null)

  if (lines.length === 0) {
    return (
      <div className="container py-5">
        <h2 className="mb-3">Tu carrito</h2>
        <p className="text-muted">Aún no has agregado productos.</p>
      </div>
    )
  }

  const subtotalBruto = calcularSubtotal(
    lines.map((l: CartLine) => ({
      precioUnitario: l.product.precioNum ?? 0,
      cantidad: l.qty,
    }))
  )

  const descuentoMonto = appliedCoupon
    ? Math.round(subtotalBruto * (appliedCoupon.porcentaje / 100))
    : 0

  const totalFinal = Math.max(0, subtotalBruto - descuentoMonto)

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault()
    setCouponError(null)
    setCouponSuccess(null)

    const normalizado = couponCode.trim().toUpperCase()
    if (!normalizado) {
      setAppliedCoupon(null)
      setCouponError('Debe ingresar un código de cupón.')
      return
    }

    const found = CUPONES_SISTEMA.find((c) => c.codigo === normalizado)
    if (!found) {
      setAppliedCoupon(null)
      setCouponError(`El cupón "${normalizado}" es inválido o no existe.`)
      return
    }

    if (!found.activo) {
      setAppliedCoupon(null)
      setCouponError(`El cupón "${normalizado}" ha expirado.`)
      return
    }

    setAppliedCoupon(found)
    setCouponSuccess(
      `Cupón ${found.codigo} aplicado correctamente (-${found.porcentaje}%).`
    )
  }

  const handleClearCoupon = () => {
    setCouponCode('')
    setAppliedCoupon(null)
    setCouponError(null)
    setCouponSuccess(null)
  }

  const handleAddUnit = (line: CartLine) => {
    const added = add(line.product)
    if (!added) {
      setStockWarning(
        `Has alcanzado el límite de stock disponible (${line.product.stock ?? line.qty} unidades) para ${line.product.nombre}.`
      )
    } else {
      setStockWarning(null)
    }
  }

  const handleGenerarBoleta = async () => {
    setLoading(true)
    setErrorMsg(null)
    setBoleta(null)

    const factor = appliedCoupon ? 1 - appliedCoupon.porcentaje / 100 : 1

    // Lo que se envía al backend
    const payload = {
      clienteNombre: 'Cliente Tienda MoAr',
      clienteEmail: '',
      items: lines.map(({ product, qty }: CartLine) => ({
        productId: product.id,
        nombre: product.nombre,
        cantidad: qty,
        precioUnitario: Math.round((product.precioNum ?? 0) * factor),
      })),
    }

    try {
      const data = await apiFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      const b: Boleta = {
        id: data.id,
        fecha: data.fecha,
        clienteNombre: data.clienteNombre,
        clienteEmail: data.clienteEmail,
        items: data.items,
        total: data.total,
        descuentoAplicado: descuentoMonto,
        cuponCodigo: appliedCoupon?.codigo,
      }

      setBoleta(b)
    } catch (err) {
      console.error(err)
      // Fallback: boleta SOLO visual en el navegador
      const itemsLocal: BoletaItem[] = lines.map(({ product, qty }: CartLine) => ({
        productoNombre: product.nombre,
        cantidad: qty,
        precioUnitario: product.precioNum ?? 0,
        subtotal: (product.precioNum ?? 0) * qty,
      }))

      setBoleta({
        id: Math.floor(Math.random() * 1_000_000),
        fecha: new Date().toISOString(),
        clienteNombre: 'Cliente Tienda MoAr',
        clienteEmail: '',
        items: itemsLocal,
        total: totalFinal,
        descuentoAplicado: descuentoMonto,
        cuponCodigo: appliedCoupon?.codigo,
      })

      setErrorMsg(
        'No se pudo conectar al backend. La boleta mostrada es solo visual (generada en el navegador).'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container py-4">
      <h2 className="mb-3">Tu carrito</h2>

      {stockWarning && (
        <div className="alert alert-warning py-2" role="alert">
          {stockWarning}
        </div>
      )}

      <div className="table-responsive">
        <table className="table align-middle">
          <thead>
            <tr>
              <th>Producto</th>
              <th className="text-center" style={{ width: 160 }}>
                Cantidad
              </th>
              <th className="text-end">Precio</th>
              <th className="text-end">Subtotal</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line: CartLine) => {
              const { product, qty } = line
              const atMaxStock =
                typeof product.stock === 'number' && qty >= product.stock
              return (
                <tr key={product.id}>
                  <td>
                    <div className="d-flex align-items-center gap-3">
                      <img
                        src={product.imagen}
                        alt={product.nombre}
                        style={{
                          width: 64,
                          height: 64,
                          objectFit: 'cover',
                          borderRadius: 8,
                        }}
                        onError={(e) => {
                          ;(e.target as HTMLImageElement).src =
                            'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=500&auto=format&fit=crop&q=80'
                        }}
                      />
                      <div>
                        <div className="fw-semibold">{product.nombre}</div>
                        <div className="text-muted" style={{ fontSize: 12 }}>
                          {product.brand}
                          {typeof product.stock === 'number' && (
                            <span> · Stock máx: {product.stock}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="text-center">
                    <div className="btn-group" role="group">
                      <button
                        className="btn btn-outline-secondary"
                        onClick={() => {
                          setStockWarning(null)
                          removeOne(product.id)
                        }}
                      >
                        -
                      </button>
                      <button className="btn btn-outline-secondary disabled">
                        {qty}
                      </button>
                      <button
                        className={`btn ${
                          atMaxStock
                            ? 'btn-outline-warning'
                            : 'btn-outline-secondary'
                        }`}
                        onClick={() => handleAddUnit(line)}
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td className="text-end">
                    {fmtCLP(product.precioNum ?? 0)}
                  </td>
                  <td className="text-end">
                    {fmtCLP((product.precioNum ?? 0) * qty)}
                  </td>
                  <td className="text-end">
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => {
                        setStockWarning(null)
                        removeLine(product.id)
                      }}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={2}></td>
              <td className="text-end fw-semibold">Subtotal</td>
              <td className="text-end fw-semibold">{fmtCLP(subtotalBruto)}</td>
              <td className="text-end">
                <button
                  id="btn-clear-cart"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => {
                    setStockWarning(null)
                    handleClearCoupon()
                    clear()
                  }}
                >
                  Vaciar
                </button>
              </td>
            </tr>
            {appliedCoupon && (
              <tr>
                <td colSpan={2}></td>
                <td className="text-end text-success fw-semibold">
                  Descuento ({appliedCoupon.codigo} -{appliedCoupon.porcentaje}%)
                </td>
                <td className="text-end text-success fw-semibold">
                  -{fmtCLP(descuentoMonto)}
                </td>
                <td></td>
              </tr>
            )}
            <tr>
              <td colSpan={2}></td>
              <td className="text-end fw-bold fs-5">Total</td>
              <td className="text-end fw-bold fs-5">{fmtCLP(totalFinal)}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Módulo de Cupones de Descuento (DEF-004 / CP36 / CP37) */}
      <div className="card mb-3">
        <div className="card-body">
          <form
            onSubmit={handleApplyCoupon}
            className="row g-2 align-items-center"
          >
            <div className="col-auto">
              <label htmlFor="coupon-input" className="col-form-label fw-semibold">
                Cupón de descuento:
              </label>
            </div>
            <div className="col-auto">
              <input
                id="coupon-input"
                type="text"
                className="form-control form-control-sm"
                placeholder="Ej: CUPON25 o CUPON50"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
              />
            </div>
            <div className="col-auto">
              <button
                id="btn-apply-coupon"
                type="submit"
                className="btn btn-sm btn-outline-primary"
              >
                Aplicar cupón
              </button>
            </div>
            {appliedCoupon && (
              <div className="col-auto">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={handleClearCoupon}
                >
                  Quitar
                </button>
              </div>
            )}
          </form>
          {couponError && (
            <div className="alert alert-danger py-1 px-2 mt-2 mb-0 small">
              {couponError}
            </div>
          )}
          {couponSuccess && (
            <div className="alert alert-success py-1 px-2 mt-2 mb-0 small">
              {couponSuccess}
            </div>
          )}
        </div>
      </div>

      <div className="d-flex justify-content-end">
        <button
          id="btn-checkout"
          className="btn btn-primary"
          onClick={handleGenerarBoleta}
          disabled={loading}
        >
          {loading ? 'Generando boleta...' : 'Proceder al pago (Simulado PMV)'}
        </button>
      </div>

      {boleta && (
        <div className="card mt-4 border-success">
          <div className="card-header bg-success text-white">
            Comprobante de Compra Simulada — Boleta #{boleta.id}
          </div>
          <div className="card-body">
            <p className="mb-1">
              <strong>Fecha:</strong>{' '}
              {new Date(boleta.fecha).toLocaleString('es-CL')}
            </p>
            <p className="mb-1">
              <strong>Cliente:</strong> {boleta.clienteNombre}
            </p>
            {boleta.cuponCodigo && (
              <p className="mb-2 text-success">
                <strong>Cupón aplicado:</strong> {boleta.cuponCodigo} (
                -{fmtCLP(boleta.descuentoAplicado ?? 0)})
              </p>
            )}

            <div className="table-responsive mt-2">
              <table className="table table-sm">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th className="text-center">Cant.</th>
                    <th className="text-end">Precio</th>
                    <th className="text-end">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {boleta.items.map((it, idx) => (
                    <tr key={idx}>
                      <td>{it.productoNombre}</td>
                      <td className="text-center">{it.cantidad}</td>
                      <td className="text-end">{fmtCLP(it.precioUnitario)}</td>
                      <td className="text-end">{fmtCLP(it.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h5 className="text-end mt-3">
              Total Pagado (Simulado): {fmtCLP(boleta.total)}
            </h5>

            {errorMsg && (
              <p className="text-warning small mt-2">{errorMsg}</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
