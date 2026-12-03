import { useEffect, useState } from 'react'
import { ClipboardList, PackageOpen, Pencil, Plus, RefreshCw, Trash2, X } from 'lucide-react'
import {
  actualizarProducto,
  crearProducto,
  eliminarProducto,
  obtenerMisProductos,
} from '../../services/productosService'
import type { CategoriaProducto, DatosProducto, Producto } from '../../types/Producto'

const OPCIONES_CATEGORIA: Array<{ valor: CategoriaProducto; etiqueta: string }> = [
  { valor: 'Exclusivos de vehículos eléctricos', etiqueta: 'Repuestos eléctricos' },
  { valor: 'Carrocería e iluminación', etiqueta: 'Repuestos de carrocería e iluminación' },
  { valor: 'Accesorios de carga', etiqueta: 'Accesorios de carga' },
]

const REPUESTOS_POR_CATEGORIA: Array<{
  categoria: CategoriaProducto
  etiquetaCategoria: string
  productos: string[]
}> = [
  {
    categoria: 'Exclusivos de vehículos eléctricos',
    etiquetaCategoria: 'Repuestos eléctricos',
    productos: [
      'Batería de tracción',
      'Módulos de batería',
      'Motor eléctrico',
      'Controlador del motor',
      'Cargador a bordo (OBC)',
      'Convertidor DC-DC',
      'BMS (Sistema de gestión de batería)',
      'Puerto de carga',
      'Contactor eléctrico',
      'Fusibles de potencia',
      'Arnés de cables eléctricos',
      'Sensor de temperatura',
    ],
  },
  {
    categoria: 'Carrocería e iluminación',
    etiquetaCategoria: 'Repuestos de carrocería e iluminación',
    productos: [
      'Faros delanteros LED',
      'Luces traseras LED',
      'Espejos retrovisores',
      'Parachoques delantero',
      'Parachoques trasero',
      'Manijas de puertas',
      'Parabrisas',
      'Vidrios laterales',
      'Guardabarros',
      'Elevadores de ventanas',
    ],
  },
  {
    categoria: 'Accesorios de carga',
    etiquetaCategoria: 'Accesorios de carga',
    productos: [
      'Cargador portátil',
      'Cable de carga',
      'Adaptador de carga',
      'Estación de carga doméstica (Wallbox)',
      'Conector de carga',
      'Protector del puerto de carga',
    ],
  },
]

const CATEGORIA_POR_PRODUCTO = new Map(
  REPUESTOS_POR_CATEGORIA.flatMap(({ categoria, productos }) =>
    productos.map((producto) => [producto, categoria] as const),
  ),
)

interface FormularioProducto {
  Nombre_Tienda: string
  Nombre_Producto: string
  Categoria: CategoriaProducto | ''
  precio: string
  stock: string
  disponible: boolean
  latitud: string
  longitud: string
}

const FORMULARIO_INICIAL: FormularioProducto = {
  Nombre_Tienda: '',
  Nombre_Producto: '',
  Categoria: '',
  precio: '',
  stock: '0',
  disponible: true,
  latitud: '',
  longitud: '',
}

function formularioDesdeProducto(producto: Producto): FormularioProducto {
  return {
    Nombre_Tienda: producto.Nombre_Tienda,
    Nombre_Producto: producto.Nombre_Producto,
    Categoria: producto.Categoria,
    precio: String(producto['Precio_Producto_(BS)']),
    stock: String(producto.Stock),
    disponible: producto.Disponible,
    latitud: producto.Latitud === null ? '' : String(producto.Latitud),
    longitud: producto.Longitud === null ? '' : String(producto.Longitud),
  }
}

function numero(valor: string): number {
  return Number(valor.replace(',', '.'))
}

function validarFormulario(formulario: FormularioProducto): string | null {
  if (!formulario.Nombre_Tienda.trim() || formulario.Nombre_Tienda.trim().length > 100) {
    return 'Indica el nombre de la tienda (máximo 100 caracteres).'
  }
  if (!formulario.Nombre_Producto.trim() || formulario.Nombre_Producto.trim().length > 150) {
    return 'Indica el nombre del repuesto (máximo 150 caracteres).'
  }
  if (!formulario.Categoria) return 'Selecciona una categoría.'
  const precio = numero(formulario.precio)
  if (!Number.isFinite(precio) || precio < 0) return 'El precio debe ser un número no negativo.'
  const stock = numero(formulario.stock)
  if (!Number.isInteger(stock) || stock < 0) return 'El stock debe ser un número entero no negativo.'
  const tieneLatitud = formulario.latitud.trim() !== ''
  const tieneLongitud = formulario.longitud.trim() !== ''
  if (tieneLatitud !== tieneLongitud) return 'Latitud y longitud deben completarse juntas.'
  if (tieneLatitud) {
    const latitud = numero(formulario.latitud)
    const longitud = numero(formulario.longitud)
    if (!Number.isFinite(latitud) || latitud < -90 || latitud > 90) {
      return 'La latitud debe estar entre -90 y 90.'
    }
    if (!Number.isFinite(longitud) || longitud < -180 || longitud > 180) {
      return 'La longitud debe estar entre -180 y 180.'
    }
  }
  return null
}

function convertirFormulario(formulario: FormularioProducto): DatosProducto {
  const stock = numero(formulario.stock)
  return {
    Nombre_Tienda: formulario.Nombre_Tienda.trim(),
    Nombre_Producto: formulario.Nombre_Producto.trim(),
    Categoria: formulario.Categoria as CategoriaProducto,
    'Precio_Producto_(BS)': numero(formulario.precio),
    Stock: stock,
    Disponible: stock > 0 && formulario.disponible,
    Latitud: formulario.latitud.trim() ? numero(formulario.latitud) : null,
    Longitud: formulario.longitud.trim() ? numero(formulario.longitud) : null,
  }
}

export default function PaginaGestionRepuestos() {
  const [productos, setProductos] = useState<Producto[]>([])
  const [formulario, setFormulario] = useState<FormularioProducto>(FORMULARIO_INICIAL)
  const [editando, setEditando] = useState<Producto | null>(null)
  const [confirmarEliminar, setConfirmarEliminar] = useState<Producto | null>(null)
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [errorAccion, setErrorAccion] = useState('')
  const [mensaje, setMensaje] = useState('')

  const cargarProductos = async () => {
    setCargando(true)
    try {
      setProductos(await obtenerMisProductos())
      setErrorAccion('')
    } catch (error) {
      setErrorAccion(error instanceof Error ? error.message : 'No se pudieron cargar tus productos')
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    let activo = true
    obtenerMisProductos()
      .then((datos) => {
        if (activo) {
          setProductos(datos)
          setErrorAccion('')
        }
      })
      .catch((error) => {
        if (activo) {
          setErrorAccion(error instanceof Error ? error.message : 'No se pudieron cargar tus repuestos')
        }
      })
      .finally(() => {
        if (activo) setCargando(false)
      })
    return () => {
      activo = false
    }
  }, [])

  const cambiarCampo = (campo: keyof FormularioProducto, valor: string | boolean) => {
    setFormulario((previo) => ({ ...previo, [campo]: valor }))
  }

  const abrirNuevo = () => {
    setEditando(null)
    setFormulario(FORMULARIO_INICIAL)
    setErrorAccion('')
    setMensaje('')
  }

  const abrirEdicion = (producto: Producto) => {
    setEditando(producto)
    setFormulario(formularioDesdeProducto(producto))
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
        await actualizarProducto(editando.id_Productos, datos)
        setMensaje('Repuesto actualizado correctamente.')
      } else {
        await crearProducto(datos)
        setMensaje('Repuesto registrado correctamente.')
      }
      setEditando(null)
      setFormulario(FORMULARIO_INICIAL)
      await cargarProductos()
    } catch (error) {
      setErrorAccion(error instanceof Error ? error.message : 'No se pudo guardar el repuesto')
    } finally {
      setGuardando(false)
    }
  }

  const eliminar = async () => {
    if (!confirmarEliminar) return
    setGuardando(true)
    setErrorAccion('')
    try {
      await eliminarProducto(confirmarEliminar.id_Productos)
      setConfirmarEliminar(null)
      setMensaje('Repuesto eliminado correctamente.')
      await cargarProductos()
    } catch (error) {
      setErrorAccion(error instanceof Error ? error.message : 'No se pudo eliminar el repuesto')
      setConfirmarEliminar(null)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="gestion-productos">
      <section className="tarjeta tarjeta-salud gestion-productos__formulario">
        <div className="tarjeta__encabezado">
          <div>
            <div className="tarjeta__titulo">{editando ? 'Editar repuesto' : 'Registrar repuesto'}</div>
            <div className="tarjeta__subtitulo">
              Completa los datos del producto. La disponibilidad se desactiva cuando el stock llega a cero.
            </div>
          </div>
          <PackageOpen size={24} aria-hidden="true" />
          {editando && (
            <button className="boton boton--icono" type="button" onClick={abrirNuevo} title="Cancelar edición">
              <X size={18} />
            </button>
          )}
        </div>
        <div className="formulario-nuevo-usuario gestion-productos__campos">
          <div className="campo">
            <label className="campo__etiqueta" htmlFor="nombre-tienda">Nombre de la tienda</label>
            <input id="nombre-tienda" className="campo__entrada" value={formulario.Nombre_Tienda} onChange={(e) => cambiarCampo('Nombre_Tienda', e.target.value)} maxLength={100} />
          </div>
          <div className="campo">
            <label className="campo__etiqueta" htmlFor="nombre-producto">Nombre del repuesto</label>
            <select
              id="nombre-producto"
              className="campo__entrada"
              value={formulario.Nombre_Producto}
              onChange={(e) => {
                const nombre = e.target.value
                cambiarCampo('Nombre_Producto', nombre)
                const categoria = CATEGORIA_POR_PRODUCTO.get(nombre)
                if (categoria) cambiarCampo('Categoria', categoria)
              }}
            >
              <option value="" disabled>Selecciona un repuesto</option>
              {REPUESTOS_POR_CATEGORIA.map(({ categoria, etiquetaCategoria, productos }) => (
                <optgroup key={categoria} label={etiquetaCategoria}>
                  {productos.map((producto) => <option key={producto} value={producto}>{producto}</option>)}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="campo">
            <label className="campo__etiqueta" htmlFor="categoria-producto">Categoría</label>
            <select id="categoria-producto" className="campo__entrada" value={formulario.Categoria} onChange={(e) => cambiarCampo('Categoria', e.target.value as CategoriaProducto)}>
              <option value="" disabled>Selecciona una categoría</option>
              {OPCIONES_CATEGORIA.map(({ valor, etiqueta }) => <option key={valor} value={valor}>{etiqueta}</option>)}
            </select>
          </div>
          <div className="campo">
            <label className="campo__etiqueta" htmlFor="precio-producto">Precio (Bs.)</label>
            <input id="precio-producto" className="campo__entrada" type="number" min="0" step="0.01" value={formulario.precio} onChange={(e) => cambiarCampo('precio', e.target.value)} />
          </div>
          <div className="campo">
            <label className="campo__etiqueta" htmlFor="stock-producto">Stock</label>
            <input id="stock-producto" className="campo__entrada" type="number" min="0" step="1" value={formulario.stock} onChange={(e) => cambiarCampo('stock', e.target.value)} />
          </div>
          <label className="casilla-google gestion-productos__disponible">
            <input type="checkbox" checked={formulario.disponible && numero(formulario.stock || '0') > 0} onChange={(e) => cambiarCampo('disponible', e.target.checked)} />
            <span><strong>Disponible</strong><small>Se mostrará en el catálogo cuando esté activa y haya stock.</small></span>
          </label>
          <div className="campo">
            <label className="campo__etiqueta" htmlFor="latitud-producto">Latitud (opcional)</label>
            <input id="latitud-producto" className="campo__entrada" type="number" min="-90" max="90" step="any" value={formulario.latitud} onChange={(e) => cambiarCampo('latitud', e.target.value)} />
          </div>
          <div className="campo">
            <label className="campo__etiqueta" htmlFor="longitud-producto">Longitud (opcional)</label>
            <input id="longitud-producto" className="campo__entrada" type="number" min="-180" max="180" step="any" value={formulario.longitud} onChange={(e) => cambiarCampo('longitud', e.target.value)} />
          </div>
          <div className="gestion-productos__acciones-formulario">
            <button className="boton boton--azul" type="button" onClick={() => void guardar()} disabled={guardando}>
              {editando ? <Pencil size={16} /> : <Plus size={16} />}
              {guardando ? 'Guardando...' : editando ? 'Guardar cambios' : 'Registrar repuesto'}
            </button>
            <button className="boton boton--claro" type="button" onClick={() => void cargarProductos()} disabled={cargando}>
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
            <div className="tarjeta__titulo">Mis repuestos</div>
            <div className="tarjeta__subtitulo">{productos.length} registrados en tu catálogo.</div>
          </div>
          <ClipboardList size={24} aria-hidden="true" />
        </div>
        {cargando ? (
          <div className="vacio"><RefreshCw className="gestion-productos__girando" size={24} />Cargando tus repuestos...</div>
        ) : productos.length === 0 ? (
          <div className="vacio"><span className="vacio__icono"><ClipboardList size={24} /></span>Aún no has registrado repuestos.</div>
        ) : (
          <div className="productos-gestion-grid">
            {productos.map((producto) => (
              <article className="producto-gestion-card" key={producto.id_Productos}>
                <div className="producto-gestion-card__encabezado">
                  <div>
                    <strong>{producto.Nombre_Producto}</strong>
                    <small>{producto.Nombre_Tienda}</small>
                  </div>
                  <span className={`insignia ${producto.Disponible && producto.Stock > 0 ? 'insignia--verde' : 'insignia--rojo'}`}>
                    {producto.Disponible && producto.Stock > 0 ? 'Disponible' : 'No disponible'}
                  </span>
                </div>
                <div className="producto-gestion-card__datos">
                  <div className="producto-gestion-card__dato"><span>Precio (Bs.)</span><strong>{Number(producto['Precio_Producto_(BS)']).toLocaleString('es-VE')}</strong></div>
                  <div className="producto-gestion-card__dato"><span>Stock</span><strong>{producto.Stock}</strong></div>
                  <div className="producto-gestion-card__dato"><span>Categoría</span><strong>{producto.Categoria}</strong></div>
                </div>
                <div className="producto-gestion-card__acciones">
                  <button className="boton boton--icono" type="button" title="Editar" onClick={() => abrirEdicion(producto)}><Pencil size={16} /></button>
                  <button className="boton boton--icono boton--peligro" type="button" title="Eliminar" onClick={() => setConfirmarEliminar(producto)}><Trash2 size={16} /></button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {confirmarEliminar && (
        <div className="fondo-modal">
          <div className="modal">
            <div className="modal__encabezado"><div className="modal__titulo">Eliminar repuesto</div><button className="boton boton--icono" type="button" onClick={() => setConfirmarEliminar(null)}><X size={18} /></button></div>
            <div className="modal__cuerpo">¿Quieres eliminar <strong>{confirmarEliminar.Nombre_Producto}</strong>? Esta acción no se puede deshacer.</div>
            <div className="modal__pie"><button className="boton boton--claro" type="button" disabled={guardando} onClick={() => setConfirmarEliminar(null)}>Cancelar</button><button className="boton boton--peligro" type="button" disabled={guardando} onClick={() => void eliminar()}><Trash2 size={15} />Eliminar</button></div>
          </div>
        </div>
      )}
    </div>
  )
}
