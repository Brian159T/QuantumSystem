import http from '../Config/http';

export interface Producto {
  id_Productos: number;
  Nombre_Tienda: string;
  Nombre_Producto: string;
  Categoria: string;
  'Precio_Producto_(BS)': number;
  Stock: number;
  Disponible: boolean;
  Latitud: number | null;
  Longitud: number | null;
}

export interface DatosProducto {
  Nombre_Tienda: string;
  Nombre_Producto: string;
  Categoria: string;
  'Precio_Producto_(BS)': number;
  Stock: number;
  Disponible: boolean;
  Latitud: number | null;
  Longitud: number | null;
}

export interface TiendaMapa {
  Nombre_Tienda: string;
  Latitud: number;
  Longitud: number;
  productosDisponibles: number;
}

const cuerpo = <T>(respuesta: { data: { body: T } }) => respuesta.data.body;

export async function obtenerTiendasProductos(): Promise<string[]> {
  return cuerpo(await http.get('/productos/tiendas'));
}

export async function obtenerProductosPorTienda(tienda: string): Promise<Producto[]> {
  return cuerpo(await http.get(`/productos/tienda/${encodeURIComponent(tienda)}`));
}

export async function obtenerTiendasMapa(): Promise<TiendaMapa[]> {
  return cuerpo(await http.get('/productos/tiendas/mapa'));
}

export async function obtenerMisProductos(): Promise<Producto[]> {
  return cuerpo(await http.get('/productos/mis-productos'));
}

export async function crearProducto(datos: DatosProducto): Promise<Producto> {
  return cuerpo(await http.post('/productos', datos));
}

export async function actualizarProducto(id: number, datos: DatosProducto): Promise<Producto> {
  return cuerpo(await http.put(`/productos/${id}`, datos));
}

export async function eliminarProducto(id: number): Promise<void> {
  await http.delete(`/productos/${id}`);
}
