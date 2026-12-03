import { useEffect, useState } from 'react'
import { PackageOpen, Store } from 'lucide-react'
import EncabezadoSeccion from '../../components/EncabezadoSeccion'
import { obtenerProductosPorTienda, obtenerTiendasProductos } from '../../services/productosService'
import type { Producto } from '../../types/Producto'
import { imagenDeProducto } from '../../utils/imagenesProductos'

function formatearPrecio(precio: number): string {
  return `${Number(precio).toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Bs.`
}

function agruparPorCategoria(productos: Producto[]): Array<[string, Producto[]]> {
  const grupos = productos.reduce<Record<string, Producto[]>>((acumulado, producto) => {
    const categoria = producto.Categoria.trim()
    if (!acumulado[categoria]) acumulado[categoria] = []
    acumulado[categoria].push(producto)
    return acumulado
  }, {})

  return Object.entries(grupos)
}

export default function PaginaRepuestos() {
  const [tiendas, setTiendas] = useState<string[]>([])
  const [tiendaSeleccionada, setTiendaSeleccionada] = useState('')
  const [productos, setProductos] = useState<Producto[]>([])
  const [cargandoTiendas, setCargandoTiendas] = useState(true)
  const [cargandoProductos, setCargandoProductos] = useState(false)
  const [errorTiendas, setErrorTiendas] = useState('')
  const [errorProductos, setErrorProductos] = useState('')

  useEffect(() => {
    let activo = true
    obtenerTiendasProductos()
      .then((datos) => {
        if (activo) {
          setTiendas(datos)
          setErrorTiendas('')
        }
      })
      .catch((error) => {
        if (activo) {
          setTiendas([])
          setErrorTiendas(error instanceof Error ? error.message : 'No se pudieron cargar las tiendas')
        }
      })
      .finally(() => {
        if (activo) setCargandoTiendas(false)
      })

    return () => {
      activo = false
    }
  }, [])

  useEffect(() => {
    if (!tiendaSeleccionada) return

    let activo = true

    obtenerProductosPorTienda(tiendaSeleccionada)
      .then((datos) => {
        if (activo) setProductos(datos)
      })
      .catch((error) => {
        if (activo) {
          setProductos([])
          setErrorProductos(error instanceof Error ? error.message : 'No se pudieron cargar los productos')
        }
      })
      .finally(() => {
        if (activo) setCargandoProductos(false)
      })

    return () => {
      activo = false
    }
  }, [tiendaSeleccionada])

  const seleccionarTienda = (tienda: string) => {
    setTiendaSeleccionada(tienda)
    setProductos([])
    setErrorProductos('')
    setCargandoProductos(Boolean(tienda))
  }

  const grupos = agruparPorCategoria(productos)

  return (
    <div className="pagina-repuestos pagina-repuestos--dinamico">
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

      <div className="pagina-repuestos__selector campo">
        <label className="campo__etiqueta" htmlFor="tienda-repuestos">Selecciona una tienda</label>
        <div className="pagina-repuestos__selector-control">
          <Store size={18} aria-hidden="true" />
          <select
            id="tienda-repuestos"
            className="campo__entrada"
            value={tiendaSeleccionada}
            onChange={(evento) => seleccionarTienda(evento.target.value)}
            disabled={cargandoTiendas || tiendas.length === 0}
          >
            <option value="">Selecciona una tienda</option>
            {tiendas.map((tienda) => <option key={tienda} value={tienda}>{tienda}</option>)}
          </select>
        </div>
      </div>

      {errorTiendas && <div className="alerta alerta--error">{errorTiendas}</div>}
      {!cargandoTiendas && !errorTiendas && tiendas.length === 0 && (
        <div className="vacio">No hay tiendas con productos disponibles.</div>
      )}
      {cargandoTiendas && <div className="vacio">Cargando tiendas disponibles...</div>}
      {tiendaSeleccionada && cargandoProductos && <div className="vacio">Cargando productos de la tienda...</div>}
      {tiendaSeleccionada && errorProductos && <div className="alerta alerta--error">{errorProductos}</div>}
      {tiendaSeleccionada && !cargandoProductos && !errorProductos && productos.length === 0 && (
        <div className="vacio">La tienda seleccionada no tiene productos disponibles.</div>
      )}
      {!tiendaSeleccionada && !cargandoTiendas && tiendas.length > 0 && (
        <div className="vacio">Selecciona una tienda para visualizar sus productos.</div>
      )}

      {!cargandoProductos && !errorProductos && grupos.map(([categoria, productosCategoria]) => (
        <section className="seccion repuestos-seccion" key={categoria}>
          <EncabezadoSeccion titulo={categoria} />
          <div className="repuestos-grid">
            {productosCategoria.map((producto) => {
              const imagen = imagenDeProducto(producto)
              return (
                <article className="repuesto-card repuesto-card--catalogo-dinamico" key={producto.id_Productos}>
                  <div className="repuesto-card__imagen">
                    {imagen && <img src={imagen} alt={producto.Nombre_Producto} loading="lazy" />}
                  </div>
                  <div className="repuesto-card__contenido">
                    <h3>{producto.Nombre_Producto}</h3>
                    <div className="repuesto-card__precio">{formatearPrecio(producto['Precio_Producto_(BS)'])}</div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
