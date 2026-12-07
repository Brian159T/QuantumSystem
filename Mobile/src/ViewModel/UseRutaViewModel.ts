import { useEffect, useState } from 'react';

import { obtenerRuta } from '../Model/RutasService';
import type { CoordenadaRuta, RutaResultado } from '../Model/RutasService';

export interface UseRutaViewModelResult {
  ruta: RutaResultado | null;
  cargandoRuta: boolean;
  errorRuta: string | null;
}

export default function useRutaViewModel(
  origen: CoordenadaRuta | null,
  destino: CoordenadaRuta | null
): UseRutaViewModelResult {
  const [ruta, setRuta] = useState<RutaResultado | null>(null);
  const [cargandoRuta, setCargandoRuta] = useState(false);
  const [errorRuta, setErrorRuta] = useState<string | null>(null);

  const origenLatitud = origen?.latitude;
  const origenLongitud = origen?.longitude;
  const destinoLatitud = destino?.latitude;
  const destinoLongitud = destino?.longitude;

  useEffect(() => {
    if (
      !Number.isFinite(origenLatitud) ||
      !Number.isFinite(origenLongitud) ||
      !Number.isFinite(destinoLatitud) ||
      !Number.isFinite(destinoLongitud)
    ) {
      setRuta(null);
      setCargandoRuta(false);
      setErrorRuta(null);
      return;
    }

    const control = new AbortController();
    setRuta(null);
    setErrorRuta(null);
    const temporizador = setTimeout(async () => {
      try {
        setCargandoRuta(true);
        setErrorRuta(null);

        const resultado = await obtenerRuta(
          { latitude: origenLatitud!, longitude: origenLongitud! },
          { latitude: destinoLatitud!, longitude: destinoLongitud! },
          control.signal
        );

        if (!control.signal.aborted) setRuta(resultado);
      } catch (error) {
        if (control.signal.aborted) return;
        setRuta(null);
        setErrorRuta(error instanceof Error ? error.message : 'No se pudo calcular la ruta');
      } finally {
        if (!control.signal.aborted) setCargandoRuta(false);
      }
    }, 300);

    return () => {
      clearTimeout(temporizador);
      control.abort();
    };
  }, [origenLatitud, origenLongitud, destinoLatitud, destinoLongitud]);

  return { ruta, cargandoRuta, errorRuta };
}
