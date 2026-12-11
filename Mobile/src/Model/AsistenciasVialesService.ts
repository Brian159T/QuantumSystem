import http from '../Config/http';

export interface AsistenciaVial {
  id_asistencia_vial: number;
  Nombre_Empresa: string;
  Servicio: string;
  Precio_Bs: number;
  Nro_de_celular: string;
}

export type DatosAsistenciaVial = Omit<AsistenciaVial, 'id_asistencia_vial'>;

const cuerpo = <T>(respuesta: { data: { body: T } }) => respuesta.data.body;

export async function obtenerAsistenciasDisponibles(): Promise<AsistenciaVial[]> {
  return cuerpo(await http.get('/asistencias-viales'));
}

export async function obtenerMisAsistencias(): Promise<AsistenciaVial[]> {
  return cuerpo(await http.get('/asistencias-viales/mis-asistencias'));
}

export async function crearAsistencia(datos: DatosAsistenciaVial): Promise<AsistenciaVial> {
  return cuerpo(await http.post('/asistencias-viales', datos));
}

export async function actualizarAsistencia(
  id: number,
  datos: DatosAsistenciaVial
): Promise<AsistenciaVial> {
  return cuerpo(await http.put(`/asistencias-viales/${id}`, datos));
}

export async function eliminarAsistencia(id: number): Promise<void> {
  await http.delete(`/asistencias-viales/${id}`);
}
