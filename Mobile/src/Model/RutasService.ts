import http from '../Config/http';

export type CoordenadaRuta = {
  latitude: number;
  longitude: number;
};

export interface RutaResultado {
  coordenadas: CoordenadaRuta[];
  distanciaKm: number;
  duracionMin: number | null;
  porCalles: boolean;
}

function coordenadaValida(coordenada: CoordenadaRuta): boolean {
  return (
    Number.isFinite(coordenada.latitude) &&
    Number.isFinite(coordenada.longitude) &&
    coordenada.latitude >= -90 &&
    coordenada.latitude <= 90 &&
    coordenada.longitude >= -180 &&
    coordenada.longitude <= 180
  );
}

function abortarSiCorresponde(signal?: AbortSignal): void {
  if (signal?.aborted) {
    const error = new Error('Solicitud cancelada');
    error.name = 'AbortError';
    throw error;
  }
}

export async function obtenerRuta(
  origen: CoordenadaRuta,
  destino: CoordenadaRuta,
  signal?: AbortSignal
): Promise<RutaResultado> {
  if (!coordenadaValida(origen) || !coordenadaValida(destino)) {
    throw new Error('Coordenadas invalidas');
  }

  abortarSiCorresponde(signal);
  const respuesta = await http.get<{ error: boolean; body: RutaResultado }>('/rutas', {
    params: {
      origenLatitud: origen.latitude,
      origenLongitud: origen.longitude,
      destinoLatitud: destino.latitude,
      destinoLongitud: destino.longitude,
    },
    signal,
  });
  abortarSiCorresponde(signal);

  if (respuesta.data.error || !respuesta.data.body?.coordenadas?.length) {
    throw new Error('No se encontro una ruta en auto para este destino');
  }

  return respuesta.data.body;
}

