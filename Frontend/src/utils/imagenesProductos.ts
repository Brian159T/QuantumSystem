import type { Producto } from '../types/Producto'

const ARCHIVOS_IMAGENES = import.meta.glob('../../assets/Imagenes productos/**/*.{webp,png,jpg,jpeg}', {
  eager: true,
  import: 'default',
  query: '?url',
}) as Record<string, string>

interface ImagenProducto {
  categoria: string
  nombre: string
  url: string
}

function normalizarTexto(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

function nombreSinExtension(ruta: string): string {
  const nombre = ruta.split('/').pop() ?? ''
  return nombre.replace(/\.[^.]+$/, '')
}

function carpetaDeCategoria(ruta: string): string {
  const segmentos = ruta.split('/')
  return segmentos.at(-2) ?? ''
}

function categoriaCoincide(categoriaProducto: string, categoriaCarpeta: string): boolean {
  const producto = normalizarTexto(categoriaProducto)
  const carpeta = normalizarTexto(categoriaCarpeta)

  if (producto.includes('electric') && carpeta.includes('electric')) return true
  if (producto.includes('carroceria') && carpeta.includes('carroceria')) return true
  if (producto.includes('carga') && carpeta.includes('carga')) return true
  return producto === carpeta
}

const ALIAS_NOMBRES = new Map<string, string>([
  [normalizarTexto('Cargador a bordo (OBC)'), normalizarTexto('Controlador a bordo OBC')],
  [normalizarTexto('BMS (Sistema de gestión de batería)'), normalizarTexto('BMS')],
  [normalizarTexto('Controlador del motor'), normalizarTexto('controlador de motor')],
  [normalizarTexto('Contactor eléctrico'), normalizarTexto('Contador electrico')],
  [normalizarTexto('Vidrios laterales'), normalizarTexto('Vidrio lateral')],
  [normalizarTexto('Protector del puerto de carga'), normalizarTexto('Protector de puerto de carga')],
  [normalizarTexto('Estación de carga doméstica (Wallbox)'), normalizarTexto('Estacion de carga domestica')],
])

const INDICE_IMAGENES: ImagenProducto[] = Object.entries(ARCHIVOS_IMAGENES).map(([ruta, url]) => ({
  categoria: normalizarTexto(carpetaDeCategoria(ruta)),
  nombre: normalizarTexto(nombreSinExtension(ruta)),
  url,
}))

export function imagenDeProducto(producto: Producto): string | undefined {
  const nombre = normalizarTexto(producto.Nombre_Producto)
  const nombreAlternativo = ALIAS_NOMBRES.get(nombre)
  const imagen = INDICE_IMAGENES.find(
    (archivo) => categoriaCoincide(producto.Categoria, archivo.categoria)
      && (archivo.nombre === nombre || archivo.nombre === nombreAlternativo),
  )

  return imagen?.url
}
