import type { Producto } from '../Model/ProductosService';
import type { AsistenciaVial } from '../Model/AsistenciasVialesService';

const normalizar = (valor: string) =>
  valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

const PRODUCTOS: Array<[string, string, any]> = [
  [
    'adaptador de carga',
    'carga',
    require('../../assets/Imagenes productos/Accesorios de carga/Adaptador de carga.webp'),
  ],
  [
    'cable de carga',
    'carga',
    require('../../assets/Imagenes productos/Accesorios de carga/Cable de carga.webp'),
  ],
  [
    'cargador portatil',
    'carga',
    require('../../assets/Imagenes productos/Accesorios de carga/Cargador portatil.webp'),
  ],
  [
    'conector de carga',
    'carga',
    require('../../assets/Imagenes productos/Accesorios de carga/Conector de carga.webp'),
  ],
  [
    'controlador a bordo obc',
    'carga',
    require('../../assets/Imagenes productos/Accesorios de carga/Controlador a bordo OBC.webp'),
  ],
  [
    'estacion de carga domestica',
    'carga',
    require('../../assets/Imagenes productos/Accesorios de carga/Estacion de carga domestica.webp'),
  ],
  [
    'protector de puerto de carga',
    'carga',
    require('../../assets/Imagenes productos/Accesorios de carga/Protector de puerto de carga.webp'),
  ],
  [
    'puerto de carga',
    'carga',
    require('../../assets/Imagenes productos/Accesorios de carga/Puerto de carga.webp'),
  ],
  [
    'arnes de cables electricos',
    'electric',
    require('../../assets/Imagenes productos/Repuestos electricos/Arnes de cables electricos.webp'),
  ],
  [
    'bateria de traccion',
    'electric',
    require('../../assets/Imagenes productos/Repuestos electricos/Bateria de traccion.webp'),
  ],
  ['bms', 'electric', require('../../assets/Imagenes productos/Repuestos electricos/BMS.webp')],
  [
    'contador electrico',
    'electric',
    require('../../assets/Imagenes productos/Repuestos electricos/Contador electrico.webp'),
  ],
  [
    'controlador de motor',
    'electric',
    require('../../assets/Imagenes productos/Repuestos electricos/controlador de motor.webp'),
  ],
  [
    'convertidor dc-dc',
    'electric',
    require('../../assets/Imagenes productos/Repuestos electricos/Convertidor DC-DC.webp'),
  ],
  [
    'fusibles de potencia',
    'electric',
    require('../../assets/Imagenes productos/Repuestos electricos/Fusibles de potencia.webp'),
  ],
  [
    'modulos de bateria',
    'electric',
    require('../../assets/Imagenes productos/Repuestos electricos/Modulos de bateria.webp'),
  ],
  [
    'motor electrico',
    'electric',
    require('../../assets/Imagenes productos/Repuestos electricos/Motor electrico.webp'),
  ],
  [
    'sensor de temperatura',
    'electric',
    require('../../assets/Imagenes productos/Repuestos electricos/Sensor de temperatura.webp'),
  ],
  [
    'elevadores de ventanas',
    'carroceria',
    require('../../assets/Imagenes productos/Repuestos de carroceria e iluminacion/Elevadores de ventanas.webp'),
  ],
  [
    'espejos retrovisores',
    'carroceria',
    require('../../assets/Imagenes productos/Repuestos de carroceria e iluminacion/Espejos retrovisores.webp'),
  ],
  [
    'faros delanteros led',
    'carroceria',
    require('../../assets/Imagenes productos/Repuestos de carroceria e iluminacion/Faros delanteros Led.webp'),
  ],
  [
    'guardabarros',
    'carroceria',
    require('../../assets/Imagenes productos/Repuestos de carroceria e iluminacion/Guardabarros.webp'),
  ],
  [
    'luces traseras led',
    'carroceria',
    require('../../assets/Imagenes productos/Repuestos de carroceria e iluminacion/Luces traseras LED.webp'),
  ],
  [
    'manijas de puertas',
    'carroceria',
    require('../../assets/Imagenes productos/Repuestos de carroceria e iluminacion/Manijas de puertas.webp'),
  ],
  [
    'parabrisas',
    'carroceria',
    require('../../assets/Imagenes productos/Repuestos de carroceria e iluminacion/Parabrisas.webp'),
  ],
  [
    'parachoques delantero',
    'carroceria',
    require('../../assets/Imagenes productos/Repuestos de carroceria e iluminacion/Parachoques delantero.webp'),
  ],
  [
    'parachoques trasero',
    'carroceria',
    require('../../assets/Imagenes productos/Repuestos de carroceria e iluminacion/Parachoques trasero.webp'),
  ],
  [
    'vidrio lateral',
    'carroceria',
    require('../../assets/Imagenes productos/Repuestos de carroceria e iluminacion/Vidrio lateral.webp'),
  ],
];

export function imagenDeProducto(producto: Producto) {
  const nombre = normalizar(producto.Nombre_Producto)
    .replace('bms (sistema de gestion de bateria)', 'bms')
    .replace('controlador del motor', 'controlador de motor');
  const categoria = normalizar(producto.Categoria);
  return PRODUCTOS.find(
    ([archivo, carpeta]) => archivo === nombre && categoria.includes(carpeta)
  )?.[2];
}

const ASISTENCIAS: Array<[string, any]> = [
  [
    'coordinacion con taller autorizado',
    require('../../assets/Asistencia Vial/Coordinacion con taller autorizado.webp'),
  ],
  [
    'servicio movil para neumaticos',
    require('../../assets/Asistencia Vial/Servicio Movil para neumaticos.webp'),
  ],
  [
    'traslado a la estacion de carga mas cercana',
    require('../../assets/Asistencia Vial/Traslado a la estacion de carga mas cercana copy.webp'),
  ],
  [
    'traslado a taller autorizado',
    require('../../assets/Asistencia Vial/Traslado a taller autorizado.webp'),
  ],
];

export function imagenDeAsistencia(servicio: AsistenciaVial) {
  return ASISTENCIAS.find(([nombre]) => nombre === normalizar(servicio.Servicio))?.[1];
}
