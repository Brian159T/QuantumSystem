import { useEffect, useMemo, useState } from 'react'
import { LifeBuoy, Phone, RefreshCw } from 'lucide-react'
import { FaWhatsapp } from 'react-icons/fa'
import EncabezadoSeccion from '../../components/EncabezadoSeccion'
import { obtenerAsistenciasDisponibles } from '../../services/asistenciasVialesService'
import type { AsistenciaVial } from '../../types/AsistenciaVial'
import { imagenDeAsistenciaVial } from '../../utils/imagenesAsistenciaVial'

function formatearPrecio(precio: number): string {
  return `${Number(precio).toLocaleString('es-BO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} Bs.`
}

function enlaceWhatsApp(numero: string): string {
  return `https://wa.me/${numero.replace(/\D/g, '')}`
}

export default function PaginaEmergencias() {
  const [asistencias, setAsistencias] = useState<AsistenciaVial[]>([])
  const [empresaSeleccionada, setEmpresaSeleccionada] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const cargarAsistencias = () => {
    setCargando(true)
    setError('')
    obtenerAsistenciasDisponibles()
      .then((datos) => setAsistencias(datos))
      .catch((motivo) => {
        setAsistencias([])
        setError(motivo instanceof Error ? motivo.message : 'No se pudieron cargar las asistencias viales')
      })
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    cargarAsistencias()
  }, [])

  const empresas = useMemo(
    () => Array.from(new Set(asistencias.map((asistencia) => asistencia.Nombre_Empresa))).sort(),
    [asistencias],
  )

  const asistenciasFiltradas = useMemo(
    () => empresaSeleccionada
      ? asistencias.filter((asistencia) => asistencia.Nombre_Empresa === empresaSeleccionada)
      : asistencias,
    [asistencias, empresaSeleccionada],
  )

  return (
    <div className="pagina-asistencia-vial">
      <div className="pagina-asistencia-vial__intro">
        <div className="pagina-asistencia-vial__intro-icono">
          <LifeBuoy size={28} />
        </div>
        <div>
          <div className="pagina-asistencia-vial__ceja">Quantum Care</div>
          <h2>Asistencia vial</h2>
          <p>Encuentra ayuda para continuar tu viaje de forma segura.</p>
        </div>
      </div>

      <div className="pagina-asistencia-vial__selector campo">
        <label className="campo__etiqueta" htmlFor="empresa-asistencia-vial">
          Selecciona una empresa
        </label>
        <div className="pagina-asistencia-vial__selector-control">
          <LifeBuoy size={18} aria-hidden="true" />
          <select
            id="empresa-asistencia-vial"
            className="campo__entrada"
            value={empresaSeleccionada}
            onChange={(evento) => setEmpresaSeleccionada(evento.target.value)}
            disabled={cargando || empresas.length === 0}
          >
            <option value="">Todas las empresas</option>
            {empresas.map((empresa) => <option key={empresa} value={empresa}>{empresa}</option>)}
          </select>
        </div>
      </div>

      {error && (
        <div className="alerta alerta--error pagina-asistencia-vial__error">
          <span>{error}</span>
          <button className="boton boton--claro" type="button" onClick={cargarAsistencias}>
            <RefreshCw size={15} /> Reintentar
          </button>
        </div>
      )}

      {cargando && <div className="vacio">Cargando empresas y servicios disponibles...</div>}
      {!cargando && !error && asistencias.length === 0 && (
        <div className="vacio">No hay servicios de asistencia vial registrados.</div>
      )}
      {!cargando && !error && asistencias.length > 0 && asistenciasFiltradas.length === 0 && (
        <div className="vacio">La empresa seleccionada no tiene servicios disponibles.</div>
      )}

      {!cargando && !error && asistenciasFiltradas.length > 0 && (
        <section className="seccion asistencia-vial-seccion">
          <EncabezadoSeccion titulo="Servicios disponibles" />
          <div className="asistencia-vial-grid">
            {asistenciasFiltradas.map((asistencia) => (
              <article className="asistencia-vial-card" key={asistencia.id_asistencia_vial}>
                <div className="asistencia-vial-card__imagen" aria-label={`Imagen de ${asistencia.Servicio}`}>
                  {imagenDeAsistenciaVial(asistencia.Servicio) ? (
                    <img
                      src={imagenDeAsistenciaVial(asistencia.Servicio)}
                      alt={asistencia.Servicio}
                      loading="lazy"
                    />
                  ) : (
                    <>
                      <LifeBuoy size={42} aria-hidden="true" />
                      <span>Imagen del servicio</span>
                    </>
                  )}
                </div>
                <div className="asistencia-vial-card__contenido">
                  <div className="asistencia-vial-card__empresa">{asistencia.Nombre_Empresa}</div>
                  <h3>{asistencia.Servicio}</h3>
                  <div className="asistencia-vial-card__precio">{formatearPrecio(asistencia.Precio_Bs)}</div>
                  <div className="asistencia-vial-card__contacto">
                    <a href={`tel:${asistencia.Nro_de_celular}`}>
                      <Phone size={17} aria-hidden="true" />
                      <span>{asistencia.Nro_de_celular}</span>
                    </a>
                    <a
                      className="asistencia-vial-card__whatsapp"
                      href={enlaceWhatsApp(asistencia.Nro_de_celular)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Contactar por WhatsApp a ${asistencia.Nombre_Empresa}`}
                    >
                      <FaWhatsapp size={19} aria-hidden="true" />
                      WhatsApp
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
