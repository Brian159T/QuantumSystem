import {
  BatteryCharging,
  Cable,
  CarFront,
  CircleDot,
  Cpu,
  Gauge,
  Lightbulb,
  PackageOpen,
  PlugZap,
  ShieldCheck,
  Store,
  Thermometer,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import EncabezadoSeccion from '../../components/EncabezadoSeccion'

type Categoria = 'eléctricos' | 'carrocería' | 'carga'

interface Repuesto {
  nombre: string
  funcion?: string
  demanda: string
  categoria: Categoria
  icono: LucideIcon
}

const CONFIGURACION_CATEGORIA: Record<Categoria, { titulo: string; icono: LucideIcon; color: string }> = {
  eléctricos: { titulo: 'Repuestos exclusivos de vehículos eléctricos', icono: BatteryCharging, color: '#2fb676' },
  carrocería: { titulo: 'Repuestos de carrocería e iluminación', icono: CarFront, color: '#4d9fff' },
  carga: { titulo: 'Accesorios de carga', icono: PlugZap, color: '#d08b2e' },
}

const REPUESTOS: Repuesto[] = [
  { nombre: 'Batería de tracción', funcion: 'Almacenar energía para la propulsión', demanda: 'Ocasional', categoria: 'eléctricos', icono: BatteryCharging },
  { nombre: 'Módulos de batería', funcion: 'Almacenar energía individualmente', demanda: 'Media-baja', categoria: 'eléctricos', icono: BatteryCharging },
  { nombre: 'Motor eléctrico', funcion: 'Impulsar el vehículo', demanda: 'Baja', categoria: 'eléctricos', icono: Gauge },
  { nombre: 'Controlador del motor', funcion: 'Regular la potencia y velocidad', demanda: 'Media-baja', categoria: 'eléctricos', icono: Cpu },
  { nombre: 'Cargador a bordo (OBC)', funcion: 'Gestionar la carga desde corriente alterna', demanda: 'Media-baja', categoria: 'eléctricos', icono: PlugZap },
  { nombre: 'Convertidor DC-DC', funcion: 'Transformar el voltaje eléctrico', demanda: 'Media-baja', categoria: 'eléctricos', icono: Cable },
  { nombre: 'BMS', funcion: 'Gestionar y proteger la batería', demanda: 'Media-baja', categoria: 'eléctricos', icono: ShieldCheck },
  { nombre: 'Puerto de carga', funcion: 'Conectar el vehículo al cargador', demanda: 'Media-baja', categoria: 'eléctricos', icono: PlugZap },
  { nombre: 'Contactor eléctrico', funcion: 'Controlar el circuito de potencia', demanda: 'Media-baja', categoria: 'eléctricos', icono: CircleDot },
  { nombre: 'Fusibles de potencia', funcion: 'Proteger los circuitos eléctricos', demanda: 'Media-baja', categoria: 'eléctricos', icono: ShieldCheck },
  { nombre: 'Arnés de cables eléctricos', funcion: 'Distribuir energía y señales', demanda: 'Media-baja', categoria: 'eléctricos', icono: Cable },
  { nombre: 'Sensor de temperatura', funcion: 'Supervisar la temperatura de los componentes', demanda: 'Media-baja', categoria: 'eléctricos', icono: Thermometer },
  { nombre: 'Faros delanteros LED', demanda: 'Alta', categoria: 'carrocería', icono: Lightbulb },
  { nombre: 'Luces traseras LED', demanda: 'Media-alta', categoria: 'carrocería', icono: Lightbulb },
  { nombre: 'Espejos retrovisores', demanda: 'Alta', categoria: 'carrocería', icono: CarFront },
  { nombre: 'Parachoques delantero', demanda: 'Media-alta', categoria: 'carrocería', icono: CarFront },
  { nombre: 'Parachoques trasero', demanda: 'Media-alta', categoria: 'carrocería', icono: CarFront },
  { nombre: 'Manijas de puertas', demanda: 'Media', categoria: 'carrocería', icono: CircleDot },
  { nombre: 'Parabrisas', demanda: 'Media-alta', categoria: 'carrocería', icono: CarFront },
  { nombre: 'Vidrios laterales', demanda: 'Media', categoria: 'carrocería', icono: CarFront },
  { nombre: 'Guardabarros', demanda: 'Media', categoria: 'carrocería', icono: CarFront },
  { nombre: 'Elevadores de ventanas', demanda: 'Media', categoria: 'carrocería', icono: Gauge },
  { nombre: 'Cargador portátil', demanda: 'Alta', categoria: 'carga', icono: PlugZap },
  { nombre: 'Cable de carga', demanda: 'Alta', categoria: 'carga', icono: Cable },
  { nombre: 'Adaptador de carga', demanda: 'Alta', categoria: 'carga', icono: Cable },
  { nombre: 'Estación de carga doméstica (Wallbox)', demanda: 'Media-alta', categoria: 'carga', icono: PlugZap },
  { nombre: 'Conector de carga', demanda: 'Media', categoria: 'carga', icono: CircleDot },
  { nombre: 'Protector del puerto de carga', demanda: 'Media', categoria: 'carga', icono: ShieldCheck },
]

const categorias: Categoria[] = ['eléctricos', 'carrocería', 'carga']

export default function PaginaRepuestos() {
  return (
    <div className="pagina-repuestos">
      <div className="pagina-repuestos__intro">
        <div className="pagina-repuestos__intro-icono">
          <PackageOpen size={28} />
        </div>
        <div>
          <div className="pagina-repuestos__ceja">Quantum Care</div>
          <h2>Catálogo de repuestos</h2>
          <p>Encuentra componentes y accesorios para mantener tu vehículo eléctrico siempre listo.</p>
        </div>
      </div>

      <div className="pagina-repuestos__tienda">
        <Store size={18} />
        <span><strong>Quantum Repuestos</strong> · tienda autorizada</span>
      </div>

      {categorias.map((categoria) => {
        const configuracion = CONFIGURACION_CATEGORIA[categoria]
        const IconoCategoria = configuracion.icono
        return (
          <section className="seccion repuestos-seccion" key={categoria}>
            <EncabezadoSeccion titulo={configuracion.titulo} />
            <div className="repuestos-grid">
              {REPUESTOS.filter((repuesto) => repuesto.categoria === categoria).map((repuesto) => {
                const IconoRepuesto = repuesto.icono
                return (
                  <article className="repuesto-card" key={repuesto.nombre}>
                    <div className="repuesto-card__imagen" aria-hidden="true" />
                    <div className="repuesto-card__icono" style={{ color: configuracion.color }}>
                      <IconoRepuesto size={22} />
                    </div>
                    <div className="repuesto-card__contenido">
                      <div className="repuesto-card__categoria">
                        <IconoCategoria size={13} /> {categoria}
                      </div>
                      <h3>{repuesto.nombre}</h3>
                      {repuesto.funcion && <p>{repuesto.funcion}</p>}
                      <div className="repuesto-card__meta">
                        <span>Demanda <strong>{repuesto.demanda}</strong></span>
                        <span className="repuesto-card__precio">Consultar</span>
                      </div>
                      <div className="repuesto-card__tienda">
                        <Store size={14} /> Quantum Repuestos
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}
