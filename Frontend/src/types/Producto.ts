export interface Producto {
  id_Productos: number
  Nombre_Tienda: string
  Nombre_Producto: string
  Categoria: CategoriaProducto
  'Precio_Producto_(BS)': number
  Stock: number
  Disponible: boolean
  Latitud: number | null
  Longitud: number | null
}

export type CategoriaProducto =
  | 'Exclusivos de vehículos eléctricos'
  | 'Carrocería e iluminación'
  | 'Accesorios de carga'

export type DatosProducto = Omit<Producto, 'id_Productos'>

export type TiendaProducto = string

export interface TiendaMapa {
  Nombre_Tienda: string
  Latitud: number
  Longitud: number
  productosDisponibles: number
}
