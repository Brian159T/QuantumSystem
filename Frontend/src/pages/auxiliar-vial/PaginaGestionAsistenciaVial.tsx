import { useEffect, useState } from 'react'
import { LifeBuoy, Pencil, Plus, RefreshCw, Trash2, X } from 'lucide-react'
import {
  actualizarAsistencia,
  crearAsistencia,
  eliminarAsistencia,
  obtenerMisAsistencias,
} from '../../services/asistenciasVialesService'
import type { AsistenciaVial, DatosAsistenciaVial } from '../../types/AsistenciaVial'

const SERVICIOS_ASISTENCIA = [
  'Traslado a la estación de carga más cercana',
  'Servicio móvil para neumáticos',
  'Coordinación con taller autorizado',
  'Traslado a taller autorizado',
] as const

interface FormularioAsistencia {
  Nombre_Empresa: string
  Servicio: string
  Precio_Bs: string
  Nro_de_celular: string
}

const FORMULARIO_INICIAL: FormularioAsistencia = {
  Nombre_Empresa: '',
  Servicio: '',
  Precio_Bs: '',
  Nro_de_celular: '',
}

function formularioDesdeAsistencia(asistencia: AsistenciaVial): FormularioAsistencia {
  return {
    Nombre_Empresa: asistencia.Nombre_Empresa,
    Servicio: asistencia.Servicio,
    Precio_Bs: String(asistencia.Precio_Bs),
    Nro_de_celular: asistencia.Nro_de_celular,
  }
}

function validarFormulario(formulario: FormularioAsistencia): string | null {
  if (!formulario.Nombre_Empresa.trim() || formulario.Nombre_Empresa.trim().length > 150) {
    return 'Indica el nombre de la empresa (máximo 150 caracteres).'
  }
  if (!SERVICIOS_ASISTENCIA.includes(formulario.Servicio as (typeof SERVICIOS_ASISTENCIA)[number])) {
    return 'Selecciona un servicio de asistencia vial.'
  }
  const precio = Number(formulario.Precio_Bs.replace(',', '.'))
  if (!Number.isFinite(precio) || precio < 0) return 'El precio debe ser un número no negativo.'
  if (!/^[+\d][\d\s().-]{5,24}$/.test(formulario.Nro_de_celular.trim())) {
    return 'Indica un número de celular válido.'
  }
  return null
}

function convertirFormulario(formulario: FormularioAsistencia): DatosAsistenciaVial {
  return {
    Nombre_Empresa: formulario.Nombre_Empresa.trim(),
    Servicio: formulario.Servicio,
    Precio_Bs: Number(formulario.Precio_Bs.replace(',', '.')),
    Nro_de_celular: formulario.Nro_de_celular.trim(),
  }
}

export default function PaginaGestionAsistenciaVial() {
  const [asistencias, setAsistencias] = useState<AsistenciaVial[]>([])
  const [formulario, setFormulario] = useState<FormularioAsistencia>(FORMULARIO_INICIAL)
  const [editando, setEditando] = useState<AsistenciaVial | null>(null)
  const [confirmarEliminar, setConfirmarEliminar] = useState<AsistenciaVial | null>(null)
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [errorAccion, setErrorAccion] = useState('')
  const [mensaje, setMensaje] = useState('')

  const cargarAsistencias = async () => {
    setCargando(true)
    try {
      setAsistencias(await obtenerMisAsistencias())
      setErrorAccion('')
    } catch (error) {
      setErrorAccion(error instanceof Error ? error.message : 'No se pudieron cargar tus servicios')
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    let activo = true
    obtenerMisAsistencias()
      .then((datos) => {
        if (activo) setAsistencias(datos)
      })
      .catch((error) => {
        if (activo) setErrorAccion(error instanceof Error ? error.message : 'No se pudieron cargar tus servicios')
      })
      .finally(() => {
        if (activo) setCargando(false)
      })
    return () => {
      activo = false
    }
  }, [])

  const cambiarCampo = (campo: keyof FormularioAsistencia, valor: string) => {
    setFormulario((previo) => ({ ...previo, [campo]: valor }))
  }

  const abrirNuevo = () => {
    setEditando(null)
    setFormulario(FORMULARIO_INICIAL)
    setErrorAccion('')
    setMensaje('')
  }

  const abrirEdicion = (asistencia: AsistenciaVial) => {
    setEditando(asistencia)
    setFormulario(formularioDesdeAsistencia(asistencia))
    setErrorAccion('')
    setMensaje('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const guardar = async () => {
    setErrorAccion('')
    setMensaje('')
    const errorValidacion = validarFormulario(formulario)
    if (errorValidacion) {
      setErrorAccion(errorValidacion)
      return
    }
    setGuardando(true)
    try {
      const datos = convertirFormulario(formulario)
      if (editando) {
        await actualizarAsistencia(editando.id_asistencia_vial, datos)
        setMensaje('Servicio de asistencia actualizado correctamente.')
      } else {
        await crearAsistencia(datos)
        setMensaje('Servicio de asistencia registrado correctamente.')
      }
      setEditando(null)
      setFormulario(FORMULARIO_INICIAL)
      await cargarAsistencias()
    } catch (error) {
      setErrorAccion(error instanceof Error ? error.message : 'No se pudo guardar el servicio')
    } finally {
      setGuardando(false)
    }
  }

  const eliminar = async () => {
    if (!confirmarEliminar) return
    setGuardando(true)
    setErrorAccion('')
    try {
      await eliminarAsistencia(confirmarEliminar.id_asistencia_vial)
      setConfirmarEliminar(null)
      setMensaje('Servicio de asistencia eliminado correctamente.')
      await cargarAsistencias()
    } catch (error) {
      setErrorAccion(error instanceof Error ? error.message : 'No se pudo eliminar el servicio')
      setConfirmarEliminar(null)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="gestion-productos gestion-asistencia-vial">
      <section className="tarjeta tarjeta-salud gestion-productos__formulario">
        <div className="tarjeta__encabezado">
          <div>
            <div className="tarjeta__titulo">{editando ? 'Editar servicio' : 'Registrar servicio'}</div>
            <div className="tarjeta__subtitulo">Publica tus servicios de asistencia vial para los usuarios.</div>
          </div>
          <LifeBuoy size={24} aria-hidden="true" />
          {editando && (
            <button className="boton boton--icono" type="button" onClick={abrirNuevo} title="Cancelar edición">
              <X size={18} />
            </button>
          )}
        </div>
        <div className="formulario-nuevo-usuario gestion-productos__campos">
          <div className="campo">
            <label className="campo__etiqueta" htmlFor="nombre-empresa-asistencia">Nombre de la empresa</label>
            <input id="nombre-empresa-asistencia" className="campo__entrada" value={formulario.Nombre_Empresa} onChange={(e) => cambiarCampo('Nombre_Empresa', e.target.value)} maxLength={150} />
          </div>
          <div className="campo">
            <label className="campo__etiqueta" htmlFor="servicio-asistencia">Servicio</label>
            <select id="servicio-asistencia" className="campo__entrada" value={formulario.Servicio} onChange={(e) => cambiarCampo('Servicio', e.target.value)}>
              <option value="" disabled>Selecciona un servicio</option>
              {SERVICIOS_ASISTENCIA.map((servicio) => <option key={servicio} value={servicio}>{servicio}</option>)}
            </select>
          </div>
          <div className="campo">
            <label className="campo__etiqueta" htmlFor="precio-asistencia">Precio (Bs)</label>
            <input id="precio-asistencia" className="campo__entrada" type="number" min="0" step="0.01" value={formulario.Precio_Bs} onChange={(e) => cambiarCampo('Precio_Bs', e.target.value)} />
          </div>
          <div className="campo">
            <label className="campo__etiqueta" htmlFor="celular-asistencia">Número de celular</label>
            <input id="celular-asistencia" className="campo__entrada" type="tel" value={formulario.Nro_de_celular} onChange={(e) => cambiarCampo('Nro_de_celular', e.target.value)} maxLength={25} placeholder="+591 70000000" />
          </div>
          <div className="gestion-productos__acciones-formulario">
            <button className="boton boton--azul" type="button" onClick={() => void guardar()} disabled={guardando}>
              {editando ? <Pencil size={16} /> : <Plus size={16} />}
              {guardando ? 'Guardando...' : editando ? 'Guardar cambios' : 'Registrar servicio'}
            </button>
            <button className="boton boton--claro" type="button" onClick={() => void cargarAsistencias()} disabled={cargando}>
              <RefreshCw size={16} /> Actualizar lista
            </button>
          </div>
        </div>
      </section>

      {errorAccion && <div className="alerta alerta--error" style={{ marginBottom: 18 }}>{errorAccion}</div>}
      {mensaje && <div className="alerta alerta--exito" style={{ marginBottom: 18 }}>{mensaje}</div>}

      <section className="tarjeta tarjeta-salud gestion-productos__lista">
        <div className="tarjeta__encabezado">
          <div>
            <div className="tarjeta__titulo">Mis servicios de asistencia vial</div>
            <div className="tarjeta__subtitulo">{asistencias.length} registrados en tu catálogo.</div>
          </div>
          <LifeBuoy size={24} aria-hidden="true" />
        </div>
        {cargando ? (
          <div className="vacio"><RefreshCw className="gestion-productos__girando" size={24} />Cargando tus servicios...</div>
        ) : asistencias.length === 0 ? (
          <div className="vacio"><span className="vacio__icono"><LifeBuoy size={24} /></span>Aún no has registrado servicios.</div>
        ) : (
          <div className="productos-gestion-grid">
            {asistencias.map((asistencia) => (
              <article className="producto-gestion-card" key={asistencia.id_asistencia_vial}>
                <div className="producto-gestion-card__encabezado">
                  <div>
                    <strong>{asistencia.Servicio}</strong>
                    <small>{asistencia.Nombre_Empresa}</small>
                  </div>
                  <LifeBuoy size={22} aria-hidden="true" />
                </div>
                <div className="producto-gestion-card__datos">
                  <div className="producto-gestion-card__dato"><span>Precio (Bs)</span><strong>{Number(asistencia.Precio_Bs).toLocaleString('es-BO')}</strong></div>
                  <div className="producto-gestion-card__dato"><span>Contacto</span><strong>{asistencia.Nro_de_celular}</strong></div>
                </div>
                <div className="producto-gestion-card__acciones">
                  <button className="boton boton--icono" type="button" title="Editar" onClick={() => abrirEdicion(asistencia)}><Pencil size={16} /></button>
                  <button className="boton boton--icono boton--peligro" type="button" title="Eliminar" onClick={() => setConfirmarEliminar(asistencia)}><Trash2 size={16} /></button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {confirmarEliminar && (
        <div className="fondo-modal">
          <div className="modal">
            <div className="modal__encabezado"><div className="modal__titulo">Eliminar servicio</div><button className="boton boton--icono" type="button" onClick={() => setConfirmarEliminar(null)}><X size={18} /></button></div>
            <div className="modal__cuerpo">¿Quieres eliminar <strong>{confirmarEliminar.Servicio}</strong>? Esta acción no se puede deshacer.</div>
            <div className="modal__pie"><button className="boton boton--claro" type="button" disabled={guardando} onClick={() => setConfirmarEliminar(null)}>Cancelar</button><button className="boton boton--peligro" type="button" disabled={guardando} onClick={() => void eliminar()}><Trash2 size={15} />Eliminar</button></div>
          </div>
        </div>
      )}
    </div>
  )
}
