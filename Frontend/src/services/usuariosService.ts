import { peticion } from './apiClient'
import type { UsuarioAdministracion } from '../types/Usuario'

interface UsuarioApi {
  id_usuario: number
  nombre_usuario: string
  correo: string
  id_rol: number
  rol?: string
}

export interface DatosNuevoUsuario {
  nombre_usuario: string
  correo: string
  contrasena?: string
  id_rol: number
  usar_google?: boolean
}

function adaptar(usuario: UsuarioApi): UsuarioAdministracion {
  const role = usuario.rol ?? (usuario.id_rol === 1 ? 'Administrador' : usuario.id_rol === 2 ? 'Cliente' : 'Comerciante')
  return {
    id: usuario.id_usuario,
    name: usuario.nombre_usuario,
    email: usuario.correo,
    id_rol: usuario.id_rol,
    role: role as UsuarioAdministracion['role'],
  }
}

export async function obtenerUsuarios(): Promise<UsuarioAdministracion[]> {
  try {
    const datos = await peticion<UsuarioApi[]>('/usuarios')
    return datos.map(adaptar)
  } catch {
    return []
  }
}

export async function crearUsuario(datos: DatosNuevoUsuario): Promise<void> {
  await peticion('/usuarios', {
    method: 'POST',
    body: JSON.stringify(datos),
  })
}

export async function eliminarUsuario(id: number): Promise<void> {
  await peticion(`/usuarios/${id}`, {
    method: 'DELETE',
  })
}
