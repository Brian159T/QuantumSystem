import Constants from 'expo-constants';

const hostExpo = Constants.expoConfig?.hostUri?.split(':')[0];
const configurada = process.env.EXPO_PUBLIC_GRAFANA_URL?.trim().replace(/\/$/, '');
const hostValido =
  hostExpo && hostExpo !== 'localhost' && hostExpo !== '127.0.0.1' ? hostExpo : null;
export const GRAFANA_BASE_URL =
  configurada || (hostValido ? `http://${hostValido}:3000` : 'http://localhost:3000');
export const GRAFANA_REQUIERE_URL_MOVIL = !configurada && !hostValido;

export const URL_PANELES_GRAFANA = {
  reservas: `${GRAFANA_BASE_URL}/d-solo/ad5j5kw/grafico-de-reservas?from=now-30d&to=now&timezone=browser&orgId=1&panelId=panel-1&theme=dark&refresh=10s`,
  estaciones: `${GRAFANA_BASE_URL}/d-solo/add5j8r/grafico-de-tabla-de-estaciones-de-carga?from=now-30d&to=now&timezone=browser&orgId=1&panelId=1&theme=dark&refresh=10s`,
  modelo: `${GRAFANA_BASE_URL}/d-solo/adljdq9/modelo-mas-reservado?from=1794855861776&to=1794859461776&timezone=browser&orgId=1&panelId=1`,
  red: `${GRAFANA_BASE_URL}/d-solo/adp8ztg/grafico-estaciones-de-carga?from=now-30d&to=now&timezone=browser&orgId=1&panelId=panel-1&theme=dark&refresh=10s`,
} as const;
