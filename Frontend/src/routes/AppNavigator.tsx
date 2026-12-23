import BarraLateral from '../components/BarraLateral'
import EncabezadoPrivado from '../components/EncabezadoPrivado'
import { useState } from 'react'
import { Home, Car, CalendarCheck, Plug, Wrench, LifeBuoy, Truck, PackageOpen, ClipboardList, LayoutDashboard, Users, ChartNoAxesCombined, BarChart3 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth'
import Saludo from '../components/Saludo'
import LoginButton from '../components/LoginButton'
import LogoutButton from '../components/LogoutButton'
import Chatbot from '../components/Chatbot'
import PaginaInicio from '../pages/invitado/PaginaInicio'
import PaginaVehiculos from '../pages/invitado/PaginaVehiculos'
import PaginaReservas from '../pages/invitado/PaginaReservas'
import PaginaInicioCliente from '../pages/cliente/PaginaInicioCliente'
import PaginaEstaciones from '../pages/cliente/PaginaEstaciones'
import PaginaTalleres from '../pages/cliente/PaginaTalleres'
import PaginaEmergencias from '../pages/cliente/PaginaEmergencias'
import PaginaRepuestos from '../pages/cliente/PaginaRepuestos'
import PaginaGestionRepuestos from '../pages/comerciante/PaginaGestionRepuestos'
import PaginaGestionAsistenciaVial from '../pages/auxiliar-vial/PaginaGestionAsistenciaVial'
import PaginaPanel from '../pages/administrador/PaginaPanel'
import PaginaUsuarios from '../pages/administrador/PaginaUsuarios'
import PaginaGraficos from '../pages/administrador/PaginaGraficos'
import PaginaProyeccionReservas from '../pages/administrador/PaginaProyeccionReservas'
import type { Vehiculo } from '../types/Vehiculo'
import { INICIO_POR_ROL, NAVEGACION, type Rol } from './config'

interface NavegacionIcono {
  id: string
  etiqueta: string
  icono: string
}

const ICONOS: Record<string, React.ReactNode> = {
  inicio: <Home size={16} />,
  vehiculos: <Car size={16} />,
  reservas: <CalendarCheck size={16} />,
  estaciones: <Plug size={16} />,
  talleres: <Wrench size={16} />,
  'asistencia-vial': <LifeBuoy size={16} />,
  repuestos: <PackageOpen size={16} />,
  'gestion-repuestos': <ClipboardList size={16} />,
  'gestion-asistencia-vial': <Truck size={16} />,
  panel: <LayoutDashboard size={16} />,
  usuarios: <Users size={16} />,
  graficos: <ChartNoAxesCombined size={16} />,
  proyeccion: <BarChart3 size={16} />,
}

function IconoNav({ nombre }: { nombre: string }) {
  return ICONOS[nombre] ?? <Home size={16} />
}

function Aplicacion() {
  const { esInvitado, esCliente, esComerciante, esAuxiliarVial, esAdministrador } = useAuth()

  const rol: Rol = esAdministrador
    ? 'administrador'
    : esAuxiliarVial
      ? 'auxiliar-vial'
      : esComerciante
      ? 'comerciante'
      : esCliente
        ? 'cliente'
        : 'invitado'
  const [pantalla, setPantalla] = useState<string>('inicio')
  const [barraVisible, setBarraVisible] = useState(true)
  const [vehiculoParaReservar, setVehiculoParaReservar] = useState<Vehiculo | null>(null)

  const navegacion: NavegacionIcono[] = NAVEGACION[rol]
  const idsValidos = navegacion.map((item) => item.id)
  const pantallaActual = idsValidos.includes(pantalla) ? pantalla : INICIO_POR_ROL[rol]

  const irA = (id: string) => { setPantalla(id); window.scrollTo({ top: 0, behavior: 'instant' }) }

  return (
    <div className={`aplicacion aplicacion--${rol}${rol === 'comerciante' || rol === 'auxiliar-vial' ? ' aplicacion--cliente' : ''}${esInvitado ? '' : ` espacio-privado${barraVisible ? '' : ' espacio-privado--barra-oculta'}`}`}>
      {!esInvitado && <BarraLateral visible={barraVisible} alAlternar={() => setBarraVisible(visible => !visible)} elementos={navegacion} actual={pantallaActual} alNavegar={irA} inicio={INICIO_POR_ROL[rol]} icono={nombre => <IconoNav nombre={nombre} />} cuenta={<><Saludo /><LogoutButton /></>} />}
      {esInvitado && <header className="cabecera-sitio">
        <div className="cabecera-sitio__interior">
          <button className="cabecera-sitio__marca" onClick={() => irA(INICIO_POR_ROL[rol])}>
            
            <span className="cabecera-sitio__nombre">QUANTUM</span>
          </button>

          <nav className="cabecera-sitio__nav" aria-label="Navegación principal">
            {navegacion.map((item) => (
              <button
                key={item.id}
                aria-current={pantallaActual === item.id ? 'page' : undefined}
                className={`cabecera-sitio__enlace${
                  pantallaActual === item.id ? ' cabecera-sitio__enlace--activo' : ''
                }`}
                onClick={() => irA(item.id)}
              >
                <IconoNav nombre={item.icono} />
                {item.etiqueta}
              </button>
            ))}
          </nav>

          <div className="cabecera-sitio__acciones">
            {esInvitado ? (
              <LoginButton />
            ) : (
              <>
                <Saludo />
                <LogoutButton />
              </>
            )}
          </div>
        </div>
      </header>}

      <main className="contenido">
        <div className="contenido__cuerpo">
          {!esInvitado && <EncabezadoPrivado pantalla={pantallaActual} administrador={esAdministrador} />}
          {rol === 'invitado' && pantallaActual === 'inicio' && (
            <PaginaInicio alVerVehiculos={() => irA('vehiculos')} />
          )}
          {rol === 'invitado' && pantallaActual === 'vehiculos' && (
            <PaginaVehiculos
              alReservar={(vehiculo) => {
                setVehiculoParaReservar(vehiculo)
                irA('reservas')
              }}
            />
          )}
          {rol === 'invitado' && pantallaActual === 'reservas' && (
            <PaginaReservas vehiculoInicial={vehiculoParaReservar} />
          )}

          {(rol === 'cliente' || rol === 'comerciante' || rol === 'auxiliar-vial') && pantallaActual === 'inicio' && (
            <PaginaInicioCliente alVerEstaciones={() => irA('estaciones')} />
          )}
          {(rol === 'cliente' || rol === 'comerciante' || rol === 'auxiliar-vial') && pantallaActual === 'estaciones' && <PaginaEstaciones />}
          {(rol === 'cliente' || rol === 'comerciante' || rol === 'auxiliar-vial') && pantallaActual === 'talleres' && <PaginaTalleres />}
          {(rol === 'cliente' || rol === 'comerciante' || rol === 'auxiliar-vial') && pantallaActual === 'emergencias' && <PaginaEmergencias />}
          {(rol === 'cliente' || rol === 'comerciante' || rol === 'auxiliar-vial') && pantallaActual === 'repuestos' && <PaginaRepuestos />}
          {rol === 'comerciante' && pantallaActual === 'gestion-repuestos' && <PaginaGestionRepuestos />}
          {rol === 'auxiliar-vial' && pantallaActual === 'gestion-asistencia-vial' && <PaginaGestionAsistenciaVial />}

          {rol === 'administrador' && pantallaActual === 'panel' && <PaginaPanel />}
          {rol === 'administrador' && pantallaActual === 'usuarios' && <PaginaUsuarios />}
          {rol === 'administrador' && pantallaActual === 'graficos' && <PaginaGraficos />}
          {rol === 'administrador' && pantallaActual === 'proyeccion' && <PaginaProyeccionReservas />}
        </div>
      </main>

      {!esInvitado && <div className="ondas-inferiores" aria-hidden="true" />}

      {esInvitado && <footer className="pie-sitio">
        <div className="pie-sitio__columna pie-sitio__bloque-marca">
          <span className="pie-sitio__logo">
            {/* ICONO: colocar aquÃ­ el icono a usar */} QUANTUM
          </span>
          <p className="pie-sitio__frase">Movilidad elÃ©ctrica para un futuro sostenible.</p>
          <div className="pie-sitio__copy">Â© {new Date().getFullYear()} Quantum Mobility Â· Voltus</div>
        </div>
        <nav className="pie-sitio__columna">
          <h4 className="pie-sitio__titulo">Producto</h4>
          <a href="#" className="pie-sitio__enlace">
            VehÃ­culos
          </a>
          <a href="#" className="pie-sitio__enlace">
            Reservas
          </a>
          <a href="#" className="pie-sitio__enlace">
            Estaciones de carga
          </a>
        </nav>
        <nav className="pie-sitio__columna">
          <h4 className="pie-sitio__titulo">Empresa</h4>
          <a href="#" className="pie-sitio__enlace">
            Nosotros
          </a>
          <a href="#" className="pie-sitio__enlace">
            Sostenibilidad
          </a>
          <a href="#" className="pie-sitio__enlace">
            Noticias
          </a>
        </nav>
        <nav className="pie-sitio__columna">
          <h4 className="pie-sitio__titulo">Soporte</h4>
          <a href="#" className="pie-sitio__enlace">
            Ayuda
          </a>
          <a href="#" className="pie-sitio__enlace">
            Privacidad
          </a>
          <a href="#" className="pie-sitio__enlace">
            TÃ©rminos
          </a>
        </nav>
      </footer>}

      <Chatbot />
    </div>
  )
}

export default function AppNavigator() {
  return <Aplicacion />
}
