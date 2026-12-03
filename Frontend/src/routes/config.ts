export type Rol = 'invitado' | 'cliente' | 'comerciante' | 'administrador'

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
    { id: 'talleres', etiqueta: 'Talleres', icono: 'talleres' },
    { id: 'emergencias', etiqueta: 'Emergencias', icono: 'emergencias' },
    { id: 'repuestos', etiqueta: 'Repuestos', icono: 'repuestos' },
  ],
  comerciante: [
    { id: 'inicio', etiqueta: 'Inicio', icono: 'inicio' },
    { id: 'estaciones', etiqueta: 'Carga', icono: 'estaciones' },
    { id: 'talleres', etiqueta: 'Talleres', icono: 'talleres' },
    { id: 'emergencias', etiqueta: 'Emergencias', icono: 'emergencias' },
    { id: 'repuestos', etiqueta: 'Repuestos', icono: 'repuestos' },
    { id: 'gestion-repuestos', etiqueta: 'Gestión de Repuestos', icono: 'gestion-repuestos' },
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
  administrador: 'panel',
}
