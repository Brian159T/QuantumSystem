export interface AsistenciaVial {
  id_asistencia_vial: number
  Nombre_Empresa: string
  Servicio: string
  Precio_Bs: number
  Nro_de_celular: string
}

export type DatosAsistenciaVial = Omit<AsistenciaVial, 'id_asistencia_vial'>
