export type Rol = 'invitado' | 'cliente' | 'comerciante' | 'auxiliar-vial' | 'administrador'

export interface Navegacion {
  id: string
  etiqueta: string
  icono: string
}

export const NAVEGACION: Record<Rol, Navegacion[]> = {
  invitado: [
    { id: 'inicio', etiqueta: 'Inicio', icono: 'inicio' },
    { id: 'vehiculos', etiqueta: 'Vehículos', icono: 'vehiculos' },
    { id: 'reservas', etiqueta: 'Reservas', icono: 'reservas' },
  ],
  cliente: [
    { id: 'inicio', etiqueta: 'Inicio', icono: 'inicio' },
    { id: 'estaciones', etiqueta: 'Carga', icono: 'estaciones' },
    { id: 'talleres', etiqueta: 'Talleres y Tiendas', icono: 'talleres' },
    { id: 'emergencias', etiqueta: 'Asistencia Vial', icono: 'asistencia-vial' },
    { id: 'repuestos', etiqueta: 'Repuestos', icono: 'repuestos' },
  ],
  comerciante: [
    { id: 'inicio', etiqueta: 'Inicio', icono: 'inicio' },
    { id: 'estaciones', etiqueta: 'Carga', icono: 'estaciones' },
    { id: 'talleres', etiqueta: 'Talleres y Tiendas', icono: 'talleres' },
    { id: 'emergencias', etiqueta: 'Asistencia Vial', icono: 'asistencia-vial' },
    { id: 'repuestos', etiqueta: 'Repuestos', icono: 'repuestos' },
    { id: 'gestion-repuestos', etiqueta: 'Gestión de Repuestos', icono: 'gestion-repuestos' },
  ],
  'auxiliar-vial': [
    { id: 'inicio', etiqueta: 'Inicio', icono: 'inicio' },
    { id: 'estaciones', etiqueta: 'Carga', icono: 'estaciones' },
    { id: 'talleres', etiqueta: 'Talleres y Tiendas', icono: 'talleres' },
    { id: 'emergencias', etiqueta: 'Asistencia Vial', icono: 'asistencia-vial' },
    { id: 'repuestos', etiqueta: 'Repuestos', icono: 'repuestos' },
    { id: 'gestion-asistencia-vial', etiqueta: 'Gestion de Asistencia Vial', icono: 'gestion-asistencia-vial' },
  ],
  administrador: [
    { id: 'panel', etiqueta: 'Panel', icono: 'panel' },
    { id: 'usuarios', etiqueta: 'Usuarios', icono: 'usuarios' },
    { id: 'graficos', etiqueta: 'Gráficos', icono: 'graficos' },
    { id: 'proyeccion', etiqueta: 'Proyección', icono: 'proyeccion' },
  ],
}

export const INICIO_POR_ROL: Record<Rol, string> = {
  invitado: 'inicio',
  cliente: 'inicio',
  comerciante: 'inicio',
  'auxiliar-vial': 'inicio',
  administrador: 'panel',
}
