import { useCallback, useEffect, useRef, useState } from 'react'
import { X, ShieldCheck, LogIn, UserPlus, CircleCheckBig } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

interface LoginModalProps {
  visible: boolean
  onCerrar: () => void
}

type Pantalla = 'login' | 'registro' | 'exito'

interface GoogleIdentity {
  accounts: {
    id: {
      initialize: (opciones: { client_id: string; callback: (respuesta: { credential: string }) => void }) => void
      renderButton: (elemento: HTMLElement, opciones: Record<string, string | number>) => void
    }
  }
}

declare global {
  interface Window {
    google?: GoogleIdentity
  }
}

export default function LoginModal({ visible, onCerrar }: LoginModalProps) {
  const {
    iniciarSesion,
    iniciarSesionConGoogle,
    registrar,
    cargandoLogin,
    cargandoGoogle,
    cargandoRegistro,
    errorLogin,
    errorRegistro,
  } =
    useAuth()

  const [pantalla, setPantalla] = useState<Pantalla>('login')

  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')

  const [nombreRegistro, setNombreRegistro] = useState('')
  const [correoRegistro, setCorreoRegistro] = useState('')
  const [contrasenaRegistro, setContrasenaRegistro] = useState('')
  const [confirmacionRegistro, setConfirmacionRegistro] = useState('')
  const [errorConfirmacion, setErrorConfirmacion] = useState<string | null>(null)
  const googleRef = useRef<HTMLDivElement>(null)

  const cerrar = useCallback(() => {
    onCerrar()
    setPantalla('login')
    setErrorConfirmacion(null)
  }, [onCerrar])

  useEffect(() => {
    if (!visible || pantalla === 'exito' || !import.meta.env.VITE_GOOGLE_CLIENT_ID) return

    const dibujarBoton = () => {
      if (!window.google || !googleRef.current) return
      googleRef.current.innerHTML = ''
      window.google.accounts.id.initialize({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        callback: ({ credential }) => void iniciarSesionConGoogle(credential).then((correcto) => {
          if (correcto) cerrar()
        }),
      })
      window.google.accounts.id.renderButton(googleRef.current, {
        theme: 'outline',
        size: 'large',
        width: 320,
        text: 'continue_with',
        shape: 'rectangular',
      })
    }

    if (window.google) {
      dibujarBoton()
      return
    }

    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = dibujarBoton
    document.head.appendChild(script)
  }, [cerrar, iniciarSesionConGoogle, pantalla, visible])

  if (!visible) return null

  const manejarLogin = async () => {
    const correcto = await iniciarSesion({ correo, contrasena })
    if (correcto) cerrar()
  }

  const manejarRegistro = async () => {
    setErrorConfirmacion(null)
    if (contrasenaRegistro !== confirmacionRegistro) {
      setErrorConfirmacion('Las contraseñas no coinciden')
      return
    }
    const correcto = await registrar({
      nombre_usuario: nombreRegistro,
      correo: correoRegistro,
      contrasena: contrasenaRegistro,
    })
    if (correcto) setPantalla('exito')
  }

  const irALogin = () => {
    setCorreo(correoRegistro)
    setContrasena('')
    setNombreRegistro('')
    setCorreoRegistro('')
    setContrasenaRegistro('')
    setConfirmacionRegistro('')
    setPantalla('login')
  }

  return (
    <div className="fondo-modal" onClick={cerrar}>
      <div className="modal" onClick={(evento) => evento.stopPropagation()}>
        <div className="modal__encabezado">
          <div className="modal__titulo">
            {pantalla === 'login'
              ? 'Iniciar sesión'
              : pantalla === 'registro'
                ? 'Crear cuenta'
                : 'Registro exitoso'}
          </div>
          <button className="boton boton--icono" onClick={cerrar} aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>

        <div className="modal__cuerpo">
          {pantalla !== 'exito' && (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                marginBottom: 22,
              }}
            >
              <div
                style={{
                  width: 60,
                  height: 60,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: 18,
                  background: 'var(--verde-suave)',
                  color: 'var(--verde)',
                  marginBottom: 12,
                }}
              >
                <ShieldCheck size={30} />
              </div>
              <div style={{ fontWeight: 700, fontSize: 18, color: 'var(--texto-principal)' }}>
                {pantalla === 'login' ? 'Bienvenido de nuevo' : 'Únete a Voltus'}
              </div>
              <div style={{ fontSize: 13, color: 'var(--texto-suave)', marginTop: 4 }}>
                {pantalla === 'login'
                  ? 'Ingresa tus datos para continuar'
                  : 'Completa el formulario para registrarte'}
              </div>
            </div>
          )}

          {pantalla !== 'exito' && (
            <div className="login-google" style={{ display: pantalla === 'login' ? 'none' : undefined }}>
              <div className="login-google__separador">
                <span>{pantalla === 'login' ? 'o continúa con' : ''}</span>
              </div>
              <div ref={googleRef} className="login-google__boton" />
              {cargandoGoogle && <div className="ayuda-texto">Validando cuenta de Google...</div>}
              {errorLogin && pantalla === 'registro' && <div className="alerta alerta--error">{errorLogin}</div>}
            </div>
          )}

          {pantalla === 'login' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="campo">
                <label className="campo__etiqueta">Correo electrónico</label>
                <input
                  className="campo__entrada"
                  type="email"
                  placeholder="tu@correo.com"
                  value={correo}
                  onChange={(evento) => setCorreo(evento.target.value)}
                />
              </div>
              <div className="campo">
                <label className="campo__etiqueta">Contraseña</label>
                <input
                  className="campo__entrada"
                  type="password"
                  placeholder="••••••••"
                  value={contrasena}
                  onChange={(evento) => setContrasena(evento.target.value)}
                />
              </div>

              {errorLogin && (
                <div
                  className={`alerta alerta--error${errorLogin.startsWith('Demasiados intentos') ? ' alerta--intentos' : ''}`}
                  role="alert"
                >
                  {errorLogin}
                </div>
              )}

              <div className="login-google">
                <div className="login-google__separador">
                  <span>{pantalla === 'login' ? 'o continúa con' : ''}</span>
                </div>
                <div ref={googleRef} className="login-google__boton" />
                {cargandoGoogle && <div className="ayuda-texto">Validando cuenta de Google...</div>}
              </div>

              <button
                className="boton boton--primario boton--completo"
                onClick={manejarLogin}
                disabled={cargandoLogin}
              >
                <LogIn size={16} />
                {cargandoLogin ? 'Ingresando...' : 'Iniciar sesión'}
              </button>

              <button
                className="boton boton--borde-verde boton--completo"
                onClick={() => setPantalla('registro')}
              >
                <UserPlus size={16} />
                ¿No tienes cuenta? Crear una cuenta
              </button>

            </div>
          ) : pantalla === 'registro' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="campo">
                <label className="campo__etiqueta">Nombre completo</label>
                <input
                  className="campo__entrada"
                  placeholder="Ej. Juan Pérez Mamani"
                  value={nombreRegistro}
                  onChange={(evento) => setNombreRegistro(evento.target.value)}
                />
              </div>
              <div className="campo">
                <label className="campo__etiqueta">Correo electrónico</label>
                <input
                  className="campo__entrada"
                  type="email"
                  placeholder="tu@correo.com"
                  value={correoRegistro}
                  onChange={(evento) => setCorreoRegistro(evento.target.value)}
                />
              </div>
              <div className="campo">
                <label className="campo__etiqueta">Contraseña</label>
                <input
                  className="campo__entrada"
                  type="password"
                  placeholder="••••••••"
                  value={contrasenaRegistro}
                  onChange={(evento) => setContrasenaRegistro(evento.target.value)}
                />
              </div>
              <div className="campo">
                <label className="campo__etiqueta">Confirmar contraseña</label>
                <input
                  className="campo__entrada"
                  type="password"
                  placeholder="••••••••"
                  value={confirmacionRegistro}
                  onChange={(evento) => setConfirmacionRegistro(evento.target.value)}
                />
              </div>

              {(errorConfirmacion || errorRegistro) && (
                <div className="alerta alerta--error">{errorConfirmacion ?? errorRegistro}</div>
              )}

              <button
                className="boton boton--primario boton--completo"
                onClick={manejarRegistro}
                disabled={cargandoRegistro}
              >
                <UserPlus size={16} />
                {cargandoRegistro ? 'Creando cuenta...' : 'Crear cuenta'}
              </button>

              <button
                className="boton boton--borde-verde boton--completo"
                onClick={() => setPantalla('login')}
              >
                Volver a iniciar sesión
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
              <div
                style={{
                  width: 76,
                  height: 76,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: 24,
                  background: 'var(--verde-suave)',
                  color: 'var(--verde)',
                  boxShadow: '0 0 0 8px var(--verde-suave)',
                }}
              >
                <CircleCheckBig size={40} />
              </div>

              <div style={{ textAlign: 'center' }}>
                <div style={{ fontWeight: 700, fontSize: 20, color: 'var(--texto-principal)' }}>
                  ¡Bienvenido a Voltus!
                </div>
                <div
                  style={{
                    fontSize: 14,
                    color: 'var(--texto-suave)',
                    marginTop: 6,
                    lineHeight: 1.5,
                  }}
                >
                  Tu cuenta fue creada exitosamente.
                  <br />
                  Ahora ingresa tus credenciales para iniciar sesión.
                </div>
              </div>

              <button className="boton boton--primario boton--completo" onClick={irALogin}>
                <LogIn size={16} />
                Ir a iniciar sesión
              </button>

              <button className="boton boton--borde-verde boton--completo" onClick={cerrar}>
                Cerrar
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
