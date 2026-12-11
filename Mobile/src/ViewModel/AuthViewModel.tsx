import React, { createContext, useContext, useState, ReactNode } from 'react';
import AuthService from '../Model/AuthService';
import { limpiarToken } from '../Config/token';
import { Usuario, Credenciales } from '../Model/Usuario';

interface AuthContextType {
  usuario: Usuario | null;
  token: string | null;
  loadingLogin: boolean;
  loadingGoogle: boolean;
  loadingRegistro: boolean;
  errorLogin: string | null;
  errorRegistro: string | null;
  login: (credenciales: Credenciales) => Promise<boolean>;
  loginConGoogle: (credential: string) => Promise<boolean>;
  registro: (credenciales: Credenciales) => Promise<boolean>;
  logout: () => void;
  // derivado del rol, listo para que la View lo consuma sin pensar
  esInvitado: boolean;
  esCliente: boolean;
  esComerciante: boolean;
  esAuxiliarVial: boolean;
  esAdministrador: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const [loadingLogin, setLoadingLogin] = useState(false);
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [loadingRegistro, setLoadingRegistro] = useState(false);
  const [errorLogin, setErrorLogin] = useState<string | null>(null);
  const [errorRegistro, setErrorRegistro] = useState<string | null>(null);

  const login = async (credenciales: Credenciales): Promise<boolean> => {
    setErrorLogin(null);
    setLoadingLogin(true);
    try {
      const data = await AuthService.login(credenciales);
      setUsuario(data.usuario);
      setToken(data.token);
      return true;
    } catch (error: any) {
      const mensaje =
        error?.response?.data?.body ||
        error?.response?.data?.mensaje ||
        error?.response?.data?.message ||
        'Correo o contraseña incorrectos';
      setErrorLogin(mensaje);
      return false;
    } finally {
      setLoadingLogin(false);
    }
  };

  const registro = async (credenciales: Credenciales): Promise<boolean> => {
    setErrorRegistro(null);
    setLoadingRegistro(true);
    try {
      const data = await AuthService.registro(credenciales);
      setUsuario(data.usuario);
      setToken(data.token);
      return true;
    } catch (error: any) {
      const mensaje =
        error?.response?.data?.body ||
        error?.response?.data?.mensaje ||
        error?.response?.data?.message ||
        'No se pudo crear la cuenta';
      setErrorRegistro(mensaje);
      return false;
    } finally {
      setLoadingRegistro(false);
    }
  };

  const loginConGoogle = async (credential: string): Promise<boolean> => {
    setErrorLogin(null);
    setLoadingGoogle(true);
    try {
      const data = await AuthService.loginConGoogle(credential);
      setUsuario(data.usuario);
      setToken(data.token);
      return true;
    } catch (error: any) {
      const mensaje =
        error?.response?.data?.body ||
        error?.response?.data?.mensaje ||
        error?.response?.data?.message ||
        'No se pudo iniciar sesión con Google';
      setErrorLogin(mensaje);
      return false;
    } finally {
      setLoadingGoogle(false);
    }
  };

  const logout = () => {
    limpiarToken();
    setUsuario(null);
    setToken(null);
  };

  const rol =
    usuario?.rol
      ?.normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim() ?? null;
  const esComerciante = rol?.includes('comerciante') ?? false;
  const esAuxiliarVial = Boolean(rol?.includes('auxiliar') && rol?.includes('vial'));
  const esCliente = rol?.includes('cliente') || esComerciante || esAuxiliarVial;

  const value: AuthContextType = {
    usuario,
    token,
    loadingLogin,
    loadingGoogle,
    loadingRegistro,
    errorLogin,
    errorRegistro,
    login,
    loginConGoogle,
    registro,
    logout,
    esInvitado: !usuario,
    esCliente,
    esComerciante,
    esAuxiliarVial,
    esAdministrador: rol?.includes('administrador') ?? false,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de un <AuthProvider>');
  return ctx;
}
