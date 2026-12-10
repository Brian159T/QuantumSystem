import http from '../Config/http';
import { API_URL } from '../Config/api';

export interface FuenteChatbot {
  tabla: string;
  id: number | string;
  titulo: string;
  texto: string;
  similitud: number;
}

export interface TurnoHistorial {
  rol: 'user' | 'assistant';
  texto: string;
}

export interface EstadoChatbot {
  enLinea: boolean;
  proveedor: string;
  modelo: string;
  ragOperativo: boolean;
  tablasIndexadas: string[];
  mensaje: string;
}

export interface RespuestaChatbot {
  texto: string;
  fuentes: FuenteChatbot[];
  proveedor: string;
  modelo: string;
}

export type EventoChatbot =
  | { tipo: 'contexto'; fuentes: FuenteChatbot[]; proveedor: string; modelo: string }
  | { tipo: 'token'; texto: string }
  | { tipo: 'fin'; texto: string; fuentes: FuenteChatbot[] }
  | { tipo: 'error'; mensaje: string };

interface ApiResponse<T> {
  error: boolean;
  body: T;
}

async function obtenerEstado(): Promise<EstadoChatbot> {
  const response = await http.get<ApiResponse<EstadoChatbot>>('/chatbot/estado');
  return response.data.body;
}

async function preguntar(
  mensaje: string,
  historial: TurnoHistorial[] = []
): Promise<RespuestaChatbot> {
  const response = await http.post<ApiResponse<RespuestaChatbot>>('/chatbot', {
    mensaje,
    historial: historial.slice(-6),
  });
  return response.data.body;
}

async function preguntarEnStream(
  mensaje: string,
  historial: TurnoHistorial[] = [],
  alEmitir: (evento: EventoChatbot) => void
): Promise<void> {
  const respuesta = await fetch(`${API_URL}/chatbot/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mensaje, historial: historial.slice(-6) }),
  });

  if (!respuesta.ok || !respuesta.body) {
    const completa = await preguntar(mensaje, historial);
    alEmitir({ tipo: 'token', texto: completa.texto });
    alEmitir({ tipo: 'fin', texto: completa.texto, fuentes: completa.fuentes });
    return;
  }

  const lector = respuesta.body.getReader();
  const decodificador = new TextDecoder();
  let buffer = '';

  const procesar = (bloque: string) => {
    let tipo = 'token';
    let carga = '';
    bloque.split('\n').forEach((linea) => {
      if (linea.startsWith('event:')) tipo = linea.slice(6).trim();
      if (linea.startsWith('data:')) carga += linea.slice(5).trim();
    });
    if (!carga) return;
    try {
      alEmitir({ tipo, ...(JSON.parse(carga) as object) } as EventoChatbot);
    } catch {
      // El backend solo emite JSON; se ignora cualquier fragmento incompleto.
    }
  };

  try {
    for (;;) {
      const { done, value } = await lector.read();
      if (done) break;
      buffer += decodificador.decode(value, { stream: true });
      const bloques = buffer.split('\n\n');
      buffer = bloques.pop() ?? '';
      bloques.forEach(procesar);
    }
    if (buffer.trim()) procesar(buffer);
  } finally {
    lector.releaseLock();
  }
}

export default {
  obtenerEstado,
  preguntar,
  preguntarEnStream,
};
