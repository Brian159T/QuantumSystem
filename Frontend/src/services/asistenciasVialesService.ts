import { peticion } from './apiClient'
import type { AsistenciaVial, DatosAsistenciaVial } from '../types/AsistenciaVial'

export async function obtenerAsistenciasDisponibles(): Promise<AsistenciaVial[]> {
  return peticion<AsistenciaVial[]>('/asistencias-viales')
}

export async function obtenerMisAsistencias(): Promise<AsistenciaVial[]> {
  return peticion<AsistenciaVial[]>('/asistencias-viales/mis-asistencias')
}

export async function crearAsistencia(datos: DatosAsistenciaVial): Promise<AsistenciaVial> {
  return peticion<AsistenciaVial>('/asistencias-viales', {
    method: 'POST',
    body: JSON.stringify(datos),
  })
}

export async function actualizarAsistencia(
  id: number,
  datos: DatosAsistenciaVial,
): Promise<AsistenciaVial> {
  return peticion<AsistenciaVial>(`/asistencias-viales/${id}`, {
    method: 'PUT',
    body: JSON.stringify(datos),
  })
}

export async function eliminarAsistencia(id: number): Promise<void> {
  await peticion(`/asistencias-viales/${id}`, { method: 'DELETE' })
}
