import { peticion } from './apiClient'
import type { DatosProducto, Producto, TiendaMapa, TiendaProducto } from '../types/Producto'

export async function obtenerTiendasProductos(): Promise<TiendaProducto[]> {
  return peticion<TiendaProducto[]>('/productos/tiendas')
}

export async function obtenerTiendasMapa(): Promise<TiendaMapa[]> {
  return peticion<TiendaMapa[]>('/productos/tiendas/mapa')
}

export async function obtenerProductosPorTienda(tienda: string): Promise<Producto[]> {
  return peticion<Producto[]>(`/productos/tienda/${encodeURIComponent(tienda)}`)
}

export async function obtenerMisProductos(): Promise<Producto[]> {
  return peticion<Producto[]>('/productos/mis-productos')
}

export async function crearProducto(datos: DatosProducto): Promise<Producto> {
  return peticion<Producto>('/productos', {
    method: 'POST',
    body: JSON.stringify(datos),
  })
}

export async function actualizarProducto(id: number, datos: DatosProducto): Promise<Producto> {
  return peticion<Producto>(`/productos/${id}`, {
    method: 'PUT',
    body: JSON.stringify(datos),
  })
}

export async function eliminarProducto(id: number): Promise<void> {
  await peticion(`/productos/${id}`, { method: 'DELETE' })
}
