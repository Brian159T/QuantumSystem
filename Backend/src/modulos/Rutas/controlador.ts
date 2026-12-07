import crearError from '../../middleware/errors';

const URL_OSRM = (process.env.OSRM_URL || 'https://router.project-osrm.org').replace(/\/$/, '');
const URL_OSRM_RESPALDO = (
    process.env.OSRM_FALLBACK_URL || 'https://routing.openstreetmap.de/routed-car'
).replace(/\/$/, '');

interface RespuestaOsrm {
    code?: string;
    routes?: {
        distance: number;
        duration: number;
        geometry?: { coordinates?: number[][] };
    }[];
}

function coordenada(query: unknown, nombre: string, minimo: number, maximo: number): number {
    const valor = Number(query);
    if (!Number.isFinite(valor) || valor < minimo || valor > maximo) {
        throw crearError(`${nombre} invalida`, 400);
    }
    return valor;
}

export default function () {
    async function ruta(origen: Record<string, unknown>, destino: Record<string, unknown>) {
        const origenLatitud = coordenada(origen.latitud, 'Latitud de origen', -90, 90);
        const origenLongitud = coordenada(origen.longitud, 'Longitud de origen', -180, 180);
        const destinoLatitud = coordenada(destino.latitud, 'Latitud de destino', -90, 90);
        const destinoLongitud = coordenada(destino.longitud, 'Longitud de destino', -180, 180);
        const sufijo = `/route/v1/driving/${origenLongitud},${origenLatitud};${destinoLongitud},${destinoLatitud}?overview=full&geometries=geojson`;
        let ultimoError: unknown = null;
        let datos: RespuestaOsrm | null = null;

        for (const baseUrl of [...new Set([URL_OSRM, URL_OSRM_RESPALDO])]) {
            try {
                const respuesta = await fetch(`${baseUrl}${sufijo}`, {
                    signal: AbortSignal.timeout(15000),
                });
                if (!respuesta.ok) {
                    ultimoError = new Error(`OSRM respondio ${respuesta.status}`);
                    continue;
                }
                datos = (await respuesta.json()) as RespuestaOsrm;
                if (datos?.code === 'Ok') break;
                ultimoError = new Error('OSRM no encontro una ruta');
            } catch (error) {
                ultimoError = error;
            }
        }

        if (!datos) {
            console.error('[rutas] No se pudo consultar OSRM', ultimoError);
            throw crearError('No se pudo conectar con el servicio de rutas', 502);
        }

        const datosRuta = datos.routes?.[0];
        const geometria = datosRuta?.geometry?.coordinates;
        const geometriaValida = geometria?.every(([longitud, latitud]) =>
            Number.isFinite(longitud) && Number.isFinite(latitud),
        );

        if (
            datos.code !== 'Ok' ||
            !datosRuta ||
            !Number.isFinite(datosRuta.distance) ||
            !Number.isFinite(datosRuta.duration) ||
            !geometria ||
            geometria.length < 2 ||
            !geometriaValida
        ) {
            throw crearError('No se encontro una ruta en auto para este destino', 404);
        }

        return {
            coordenadas: geometria.map(([longitud, latitud]) => ({
                latitude: latitud,
                longitude: longitud,
            })),
            distanciaKm: datosRuta.distance / 1000,
            duracionMin: datosRuta.duration / 60,
            porCalles: true,
        };
    }

    return { ruta };
}

