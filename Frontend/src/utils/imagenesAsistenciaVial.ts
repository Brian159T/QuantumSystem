const ARCHIVOS_IMAGENES = import.meta.glob('../../assets/Asistencia Vial/**/*.{webp,png,jpg,jpeg}', {
  eager: true,
  import: 'default',
  query: '?url',
}) as Record<string, string>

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

const ALIAS_NOMBRES = new Map<string, string>([
  [
    normalizarTexto('Traslado a la estación de carga más cercana'),
    normalizarTexto('Traslado a la estacion de carga mas cercana copy'),
  ],
])

const INDICE_IMAGENES = Object.entries(ARCHIVOS_IMAGENES).map(([ruta, url]) => ({
  nombre: normalizarTexto(nombreSinExtension(ruta)),
  url,
}))

export function imagenDeAsistenciaVial(servicio: string): string | undefined {
  const nombre = normalizarTexto(servicio)
  const nombreAlternativo = ALIAS_NOMBRES.get(nombre)
  return INDICE_IMAGENES.find(
    (archivo) => archivo.nombre === nombre || archivo.nombre === nombreAlternativo,
  )?.url
}
