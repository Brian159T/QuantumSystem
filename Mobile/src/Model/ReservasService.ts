import http from '../Config/http';

const RESERVAS_URL = '/reservas';

export interface NuevaReserva {
  nombres: string;
  apellidos: string;
  cedula_identidad: string;
  modelo: string;
  color: number;
}

export interface ReservaCreada {
  Codigo_Reserva: string;
  id_reserva: number;
  Fecha_Reserva: string;
  Fecha_expiracion: string;
  Estado: string;
  modelo: string;
  color: number;
}

interface ApiResponse {
  error: boolean;
  body: ReservaCreada;
}

async function crearReserva(reserva: NuevaReserva): Promise<ReservaCreada> {
  const response = await http.post<ApiResponse>(RESERVAS_URL, reserva);

  return response.data.body;
}

export default {
  crearReserva,
};
