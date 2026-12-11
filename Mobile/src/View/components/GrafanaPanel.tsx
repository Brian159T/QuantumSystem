import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { GRAFANA_REQUIERE_URL_MOVIL } from '../../Config/grafana';

interface GrafanaPanelProps {
  url: string;
  titulo: string;
}

export default function GrafanaPanel({ url, titulo }: GrafanaPanelProps) {
  const [error, setError] = useState('');
  return (
    <View style={styles.contenedor}>
      {GRAFANA_REQUIERE_URL_MOVIL ? (
        <View style={styles.errorBox}>
          <Text style={styles.textoError}>
            Configura EXPO_PUBLIC_GRAFANA_URL con la IP accesible de Grafana para este dispositivo.
          </Text>
        </View>
      ) : (
        <WebView
          source={{ uri: url }}
          style={styles.webview}
          originWhitelist={['*']}
          javaScriptEnabled
          domStorageEnabled
          startInLoadingState
          renderLoading={() => (
            <View style={styles.cargando}>
              <ActivityIndicator color="#2fb676" />
              <Text style={styles.textoCargando}>Cargando {titulo}...</Text>
            </View>
          )}
          onError={(evento) =>
            setError(evento.nativeEvent.description || 'No se pudo conectar con Grafana.')
          }
          onHttpError={(evento) =>
            setError(`Grafana respondió con HTTP ${evento.nativeEvent.statusCode}.`)
          }
          mixedContentMode="always"
          thirdPartyCookiesEnabled
        />
      )}
      {!!error && (
        <View style={styles.errorBox}>
          <Text style={styles.textoError}>{error}</Text>
          <Text style={styles.textoAyuda}>
            Verifica que el móvil pueda abrir {url} en su navegador, que Grafana escuche en
            0.0.0.0:3000 y que la red/firewall permita el puerto 3000. La sesión de Grafana sigue
            siendo independiente.
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { height: 360, overflow: 'hidden', borderRadius: 12, backgroundColor: '#101c2e' },
  webview: { flex: 1, backgroundColor: '#101c2e' },
  cargando: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#101c2e',
  },
  textoCargando: { color: '#b2bfd4', fontSize: 12 },
  errorBox: { flex: 1, padding: 18, justifyContent: 'center', backgroundColor: '#251b1b' },
  textoError: { color: '#ffb4ab', fontSize: 13, fontWeight: '700', textAlign: 'center' },
  textoAyuda: {
    color: '#e8c7c2',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 16,
  },
});
