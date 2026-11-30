import MedioVisual from '../../components/MedioVisual'
import imagenEqute from '../../../assets/Equte completo blanco.png'
import imagenNexus from '../../../assets/nexus entero mejor calidad.webp'
import imagenTrooper from '../../../assets/Trooper/DSC_5125.jpg'
import imagenStreetHunter from '../../../assets/TS Street Hunter.png'
import imagenStreetHunterPro from '../../../assets/ts street hunter pro.png'
import equteBlanco from '../../../assets/Equte/Equte blanco copy.png'
import equteBotones from '../../../assets/Equte/Equte botones copy 2.png'
import equteGris from '../../../assets/Equte/Equte gris copy.png'
import equtePalanca from '../../../assets/Equte/Equte palanca copy 2.png'
import equtePantalla from '../../../assets/Equte/Equte pantalla copy 2.png'
import equteVolante from '../../../assets/Equte/Equte volante copy 2.png'
import nexus6437 from '../../../assets/Nexus/DSC_6437.jpg'
import nexus6448 from '../../../assets/Nexus/DSC_6448.jpg'
import nexus6474 from '../../../assets/Nexus/DSC_6474.jpg'
import nexus6505 from '../../../assets/Nexus/DSC_6505.jpg'
import nexusVolante from '../../../assets/Nexus/Volante nexus plus.png'
import nexusCaja from '../../../assets/Nexus/Caja nexus plus.png'
import e4Blanca from '../../../assets/E4/E4 blanca.png'
import e4GrisClaro from '../../../assets/E4/E4 Gris claro.png'
import e4BotonesDos from '../../../assets/E4/E4 Montanero Botones 2.png'
import e4Botones from '../../../assets/E4/E4 Montanero botones.png'
import e4Conector from '../../../assets/E4/E4 Montanero conector.png'
import e4Portada from '../../../assets/E4/E4 Montanero portada 4.png'
import streetHunterProDobleBateria from '../../../assets/TSSTREETHUNTERPRO/ts street hunter pro (doble batería).png'
import streetHunterPro from '../../../assets/TSSTREETHUNTERPRO/ts street hunter pro.png'
import streetHunterProRuedaPiscina from '../../../assets/TSSTREETHUNTERPRO/ts street hunter pro rueda piscina.webp'
import trooper3827 from '../../../assets/Trooper/DSC_3827.jpg'
import trooper3831 from '../../../assets/Trooper/DSC_3831.jpg'
import trooper3835 from '../../../assets/Trooper/DSC_3835.jpg'
import trooper3848 from '../../../assets/Trooper/DSC_3848.jpg'
import streetHunter64 from '../../../assets/TS Street Hunter/6-4.webp'
import streetHunterRueda from '../../../assets/TS Street Hunter/rueda atras.webp'
import streetHunterTransmision from '../../../assets/TS Street Hunter/Transmision.webp'
import streetHunterModelo from '../../../assets/TS Street Hunter/ts-street-hunter-pro-1-1.webp'
import { MULTIMEDIA } from '../../config/multimedia'
import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  BatteryCharging,
  CalendarCheck,
  CarFront,
  ChevronLeft,
  ChevronRight,
  Gauge,
  Palette,
  PlugZap,
  Users,
} from 'lucide-react'
import EncabezadoSeccion from '../../components/EncabezadoSeccion'
import { useVehiculos } from '../../hooks/useDatos'
import type { Vehiculo } from '../../types/Vehiculo'

interface PaginaVehiculosProps {
  alReservar: (vehiculo: Vehiculo) => void
}

const esEqute = (nombre: string) => nombre.toLowerCase().replace(/[^a-z]/g, '').includes('equte')
const esE4 = (nombre: string) => /\be\s*-?\s*4\b/i.test(nombre)
const esNexus = (nombre: string) => /nexus\s*plus/i.test(nombre)
const esStreetHunter = (nombre: string) => /street\s*hunter/i.test(nombre)
const esStreetHunterPro = (nombre: string) => esStreetHunter(nombre) && /\bpro\b/i.test(nombre)
const esStreetHunterNormal = (nombre: string) => esStreetHunter(nombre) && !esStreetHunterPro(nombre)
const esTrooper = (nombre: string) => /trooper/i.test(nombre)

const imagenesEqute = [
  { src: equteBlanco, alt: 'Kaiyi Equte blanco' },
  { src: equteBotones, alt: 'Botones interiores del Kaiyi Equte' },
  { src: equteGris, alt: 'Kaiyi Equte gris' },
  { src: equtePalanca, alt: 'Palanca de cambios del Kaiyi Equte' },
  { src: equtePantalla, alt: 'Pantalla del Kaiyi Equte' },
  { src: equteVolante, alt: 'Volante del Kaiyi Equte' },
]

const imagenesNexus = [
  { src: nexus6437, alt: 'Nexus Plus, vista exterior' },
  { src: nexus6448, alt: 'Nexus Plus, vista lateral' },
  { src: nexus6474, alt: 'Nexus Plus, detalle exterior' },
  { src: nexus6505, alt: 'Nexus Plus, vista interior' },
  { src: nexusVolante, alt: 'Volante del Nexus Plus' },
  { src: nexusCaja, alt: 'Caja del Nexus Plus' },
]

const imagenesE4 = [
  { src: e4Blanca, alt: 'E4 Montañero blanco' },
  { src: e4GrisClaro, alt: 'E4 Montañero gris claro' },
  { src: e4BotonesDos, alt: 'Botones del E4 Montañero' },
  { src: e4Botones, alt: 'Interior del E4 Montañero' },
  { src: e4Conector, alt: 'Conector de carga del E4 Montañero' },
]

const imagenesStreetHunterPro = [
  { src: streetHunterProDobleBateria, alt: 'TS Street Hunter Pro de doble batería' },
  { src: streetHunterPro, alt: 'TS Street Hunter Pro' },
  { src: streetHunterProRuedaPiscina, alt: 'Rueda del TS Street Hunter Pro' },
]

const imagenesStreetHunter = [
  { src: streetHunter64, alt: 'TS Street Hunter, vista de la motocicleta' },
  { src: streetHunterRueda, alt: 'Rueda trasera del TS Street Hunter' },
  { src: streetHunterTransmision, alt: 'Transmisión del TS Street Hunter' },
  { src: streetHunterModelo, alt: 'TS Street Hunter, vista lateral' },
]

const imagenesTrooper = [
  { src: trooper3827, alt: 'Trooper, vista exterior frontal' },
  { src: trooper3831, alt: 'Trooper, vista exterior lateral' },
  { src: trooper3835, alt: 'Trooper, detalle exterior' },
  { src: trooper3848, alt: 'Trooper, vista posterior' },
]

function presentacionModelo(nombre: string) {
  if (esEqute(nombre)) return { imagen: imagenEqute, nombre: 'KAIYI EQUTE', textoBlanco: false }
  if (esE4(nombre)) return { imagen: e4Portada, nombre: 'E4 MONTAÑERO', textoBlanco: true }
  if (esNexus(nombre)) return { imagen: imagenNexus, nombre: 'NEXUS PLUS', textoBlanco: true }
  if (/trooper/i.test(nombre)) return { imagen: imagenTrooper, nombre: 'TROOPER', textoBlanco: true }
  return null
}

export default function PaginaVehiculos({ alReservar }: PaginaVehiculosProps) {
  const { datos: modelos, cargando } = useVehiculos()
  const [seleccionado, setSeleccionado] = useState<Vehiculo | null>(null)
  const [colorPorModelo, setColorPorModelo] = useState<Record<string, number>>({})
  const [indiceImagenEqute, setIndiceImagenEqute] = useState(0)

  const nombreSeleccionado = seleccionado?.Nombre_Modelo ?? ''
  const esModeloConCarrusel =
    esEqute(nombreSeleccionado) ||
    esNexus(nombreSeleccionado) ||
    esE4(nombreSeleccionado) ||
    esStreetHunterPro(nombreSeleccionado) ||
    esStreetHunterNormal(nombreSeleccionado) ||
    esTrooper(nombreSeleccionado)
  const imagenesCarrusel = esEqute(nombreSeleccionado)
    ? imagenesEqute
    : esNexus(nombreSeleccionado)
      ? imagenesNexus
      : esE4(nombreSeleccionado)
        ? imagenesE4
        : esStreetHunterPro(nombreSeleccionado)
          ? imagenesStreetHunterPro
          : esStreetHunterNormal(nombreSeleccionado)
            ? imagenesStreetHunter
            : imagenesTrooper

  useEffect(() => {
    if (!seleccionado || !esModeloConCarrusel) return

    const intervalo = window.setInterval(() => {
      setIndiceImagenEqute((indiceActual) => (indiceActual + 1) % imagenesCarrusel.length)
    }, 5000)

    return () => window.clearInterval(intervalo)
  }, [esModeloConCarrusel, imagenesCarrusel.length, seleccionado])

  if (seleccionado) {
    const indiceColor = colorPorModelo[seleccionado.id_vehiculo ?? seleccionado.Nombre_Modelo] ?? 0
    const colorActivo = seleccionado.colores?.[indiceColor]

    const especificaciones = [
      { icono: BatteryCharging, etiqueta: 'Autonomía', valor: seleccionado.Autonomia, color: 'var(--verde)' },
      { icono: Gauge, etiqueta: 'Vel. máx.', valor: seleccionado.Velocidad_Maxima, color: 'var(--naranja)' },
      { icono: PlugZap, etiqueta: 'Carga rápida', valor: seleccionado.Carga_Rapida, color: 'var(--azul)' },
      { icono: Users, etiqueta: 'Asientos', valor: `${seleccionado.Nro_Asientos} pas.`, color: 'var(--azul)' },
      { icono: CarFront, etiqueta: 'Tracción', valor: seleccionado.Traccion, color: 'var(--morado)' },
    ]

    return (
      <div className="detalle-editorial">
        <div className="detalle-vehiculo__encabezado">
          <div>
            <h2 className="titulo-seccion">{seleccionado.Nombre_Modelo}</h2>
            <div style={{ color: 'var(--texto-pagina-suave)', fontSize: 13 }}>{seleccionado.Tipo}</div>
          </div>
          <button className="boton boton--claro" onClick={() => setSeleccionado(null)}>
            <ArrowLeft size={16} />
            Volver al catálogo
          </button>
        </div>

        {esModeloConCarrusel ? (
          <div
            className="carrusel-vehiculo"
            aria-label={`Galería de ${esEqute(seleccionado.Nombre_Modelo) ? 'Kaiyi Equte' : esNexus(seleccionado.Nombre_Modelo) ? 'Nexus Plus' : esE4(seleccionado.Nombre_Modelo) ? 'E4 Montañero' : esStreetHunterPro(seleccionado.Nombre_Modelo) ? 'TS Street Hunter Pro' : esStreetHunterNormal(seleccionado.Nombre_Modelo) ? 'TS Street Hunter' : 'Trooper'}`}
          >
            <div className="carrusel-vehiculo__principal">
              <img
                key={imagenesCarrusel[indiceImagenEqute].src}
                src={imagenesCarrusel[indiceImagenEqute].src}
                alt={imagenesCarrusel[indiceImagenEqute].alt}
              />
              <button
                type="button"
                className="carrusel-vehiculo__control carrusel-vehiculo__control--anterior"
                aria-label="Imagen anterior"
                onClick={() =>
                  setIndiceImagenEqute(
                    (indiceImagenEqute - 1 + imagenesCarrusel.length) % imagenesCarrusel.length,
                  )
                }
              >
                <ChevronLeft size={24} />
              </button>
              <button
                type="button"
                className="carrusel-vehiculo__control carrusel-vehiculo__control--siguiente"
                aria-label="Imagen siguiente"
                onClick={() => setIndiceImagenEqute((indiceImagenEqute + 1) % imagenesCarrusel.length)}
              >
                <ChevronRight size={24} />
              </button>
            </div>
            <div className="carrusel-vehiculo__miniaturas" role="tablist" aria-label="Imágenes del vehículo">
              {imagenesCarrusel.map((imagen, indice) => (
                <button
                  type="button"
                  role="tab"
                  aria-label={`Ver imagen ${indice + 1}: ${imagen.alt}`}
                  aria-selected={indice === indiceImagenEqute}
                  className={`carrusel-vehiculo__miniatura${indice === indiceImagenEqute ? ' carrusel-vehiculo__miniatura--activa' : ''}`}
                  key={imagen.src}
                  onClick={() => setIndiceImagenEqute(indice)}
                >
                  <img src={imagen.src} alt="" aria-hidden="true" />
                </button>
              ))}
            </div>
            <div className="carrusel-vehiculo__indicadores" aria-hidden="true">
              {imagenesCarrusel.map((imagen, indice) => (
                <span className={indice === indiceImagenEqute ? 'activo' : ''} key={imagen.src} />
              ))}
            </div>
          </div>
        ) : (
          <MedioVisual
            key={seleccionado.id_vehiculo ?? seleccionado.Nombre_Modelo}
            imagen={seleccionado.imagen}
            descripcion={seleccionado.Nombre_Modelo}
          />
        )}

        <div className="tarjeta" style={{ marginBottom: 20 }}>
          <div className="tarjeta__encabezado">
            <div>
              <div className="tarjeta__titulo">Colores disponibles</div>
              <div className="tarjeta__subtitulo">
                {colorActivo?.nombre ??
                  (seleccionado.colores?.length ? 'Selecciona un color' : 'Sin colores disponibles')}
              </div>
            </div>
            <Palette size={22} style={{ color: 'var(--verde)' }} />
          </div>
          {seleccionado.colores?.length ? (
            <div className="swatches">
              {seleccionado.colores.map((color, indice) => (
                <button
                  aria-label={color.nombre}
                  aria-pressed={indice === indiceColor}
                  key={color.nombre}
                  title={color.nombre}
                  className={`swatch${indice === indiceColor ? ' swatch--seleccionado' : ''}`}
                  style={{ backgroundColor: color.hex }}
                  onClick={() =>
                    setColorPorModelo((previo) => ({
                      ...previo,
                      [seleccionado.id_vehiculo ?? seleccionado.Nombre_Modelo]: indice,
                    }))
                  }
                />
              ))}
            </div>
          ) : null}
        </div>

        <div className="ficha-tecnica">
          {especificaciones.map((especificacion) => (
            <div key={especificacion.etiqueta} className="ficha-tecnica__item">
              <div
                className="ficha-tecnica__icono"
                style={{ background: 'var(--fondo-claro)', color: especificacion.color }}
              >
                <especificacion.icono size={20} />
              </div>
              <div>
                <div className="ficha-tecnica__etiqueta">{especificacion.etiqueta}</div>
                <div className="ficha-tecnica__valor">{especificacion.valor}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="precio-cta">
          <div>
            <div className="tarjeta__subtitulo">Precio base</div>
            <div className="precio-cta__valor">
              {seleccionado.precio ?? 'Consultar'}
              {seleccionado.precioOriginal && (
                <span className="precio-cta__original">{seleccionado.precioOriginal}</span>
              )}
            </div>
          </div>
          <button className="boton boton--primario" onClick={() => alReservar(seleccionado)}>
            <CalendarCheck size={16} />
            Reservar este modelo
          </button>
        </div>
        <p style={{ fontSize: 12, color: 'var(--texto-pagina-suave)', marginTop: 10, textAlign: 'center' }}>
          Reservar tu modelo no tiene costo
        </p>
      </div>
    )
  }

  return (
    <div className="pagina-vehiculos editorial">
      <MedioVisual video={MULTIMEDIA.videoVehiculos} imagen={MULTIMEDIA.portadaVideo} descripcion="Interior de un vehículo Quantum" mostrarControl={false} />
      <section className="editorial__hero">
        <p className="editorial__ceja">LA FAMILIA QUANTUM</p>
        <h1>Eléctrico. Extraordinario.</h1>
        <p className="editorial__subtitulo">Un modelo para cada forma de moverte.</p>
        <a className="boton boton--primario" href="#catalogo">Explorar el catálogo</a>
      </section>
      <section className="editorial__seccion" id="catalogo">
      <EncabezadoSeccion titulo="CATÁLOGO DE VEHÍCULOS" contador={`${modelos.length} modelos`} />
      <div className="rejilla-vehiculos">
        {modelos.map((modelo, indice) => {
          const presentacion = presentacionModelo(modelo.Nombre_Modelo)
          return (
          <button
            key={modelo.id_vehiculo ?? modelo.Nombre_Modelo}
            className={`tarjeta-vehiculo${presentacion ? ' tarjeta-vehiculo--equte' : ''}${esStreetHunter(modelo.Nombre_Modelo) ? ' tarjeta-vehiculo--street' : ''}`}
            aria-label={esEqute(modelo.Nombre_Modelo) ? 'Kaiyi Equte' : modelo.Nombre_Modelo}
            onClick={() => {
              setIndiceImagenEqute(0)
              setSeleccionado(modelo)
            }}
          >
            {presentacion ? <>
              <img className="equte-imagen" src={presentacion.imagen} alt={presentacion.nombre} />
              <span className={`equte-nombre${presentacion.textoBlanco ? ' equte-nombre--e4' : ''}`}>{presentacion.nombre}</span>
            </> : <>
            <span className="tarjeta-vehiculo__indice">{indice + 1}.</span>
            <div className="tarjeta-vehiculo__info">
              <div className="tarjeta-vehiculo__fila-nombre">
                <span className="tarjeta-vehiculo__nombre">{modelo.Nombre_Modelo}</span>
                {modelo.etiqueta && (
                  <span className="insignia insignia--verde">{modelo.etiqueta}</span>
                )}
              </div>
              <div style={{ fontSize: 12, color: 'var(--texto-suave)' }}>{modelo.Tipo}</div>
              <div className="tarjeta-vehiculo__especificacion">
                <BatteryCharging size={12} style={{ color: 'var(--verde)' }} />
                {modelo.Autonomia}
              </div>
              <div className="tarjeta-vehiculo__especificacion">
                <PlugZap size={12} style={{ color: 'var(--azul)' }} />
                {modelo.Carga_Rapida}
              </div>
              {modelo.colores && (
                <div className="swatches">
                  {modelo.colores.slice(0, 4).map((color) => (
                    <span key={color.nombre} className="swatch" style={{ backgroundColor: color.hex }} />
                  ))}
                </div>
              )}
              <div className="tarjeta-vehiculo__precio">
                {modelo.precio ?? 'Consultar'} USD
              </div>
            </div>
            <MedioVisual imagen={esStreetHunter(modelo.Nombre_Modelo) ? (/\bpro\b/i.test(modelo.Nombre_Modelo) ? imagenStreetHunterPro : imagenStreetHunter) : modelo.imagen} descripcion={modelo.Nombre_Modelo} />
            </>}
          </button>
        )})}
      </div>
      {!modelos.length && <p className="editorial__estado" role="status">{cargando ? 'Cargando modelos…' : 'No hay modelos disponibles en este momento.'}</p>}
      </section>
    </div>
  )
}
