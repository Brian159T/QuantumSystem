import { createContext, useContext } from 'react'
import type { Credenciales, DatosRegistro, Usuario } from '../types/Usuario'

export interface AuthContextType {
  usuario: Usuario | null
  token: string | null
  cargandoLogin: boolean
  cargandoRegistro: boolean
  cargandoGoogle: boolean
  errorLogin: string | null
  errorRegistro: string | null
  iniciarSesion: (credenciales: Credenciales) => Promise<boolean>
  registrar: (datos: DatosRegistro) => Promise<boolean>
  iniciarSesionConGoogle: (credential: string) => Promise<boolean>
  cerrarSesion: () => void
  esInvitado: boolean
  esCliente: boolean
  esComerciante: boolean
  esAuxiliarVial: boolean
  esAdministrador: boolean
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function useAuth() {
  const contexto = useContext(AuthContext)
  if (!contexto) throw new Error('useAuth debe usarse dentro de un <AuthProvider>')
  return contexto
}
