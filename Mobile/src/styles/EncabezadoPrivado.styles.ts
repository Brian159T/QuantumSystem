import { StyleSheet } from 'react-native';
import { MOBILE_THEME } from './mobileTheme';

export const styles = StyleSheet.create({
  contenedor: {
    marginBottom: 16,
    backgroundColor: MOBILE_THEME.primary,
  },
  waveHeader: {
    minHeight: 190,
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 62,
    overflow: 'hidden',
  },
  textContent: { position: 'relative', zIndex: 2 },
  etiqueta: {
    color: '#B7D8EE',
    fontSize: 10,
    letterSpacing: 1.2,
    marginBottom: 14,
    fontWeight: '700',
  },
  titulo: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.5,
    lineHeight: 34,
  },
  descripcion: { color: '#DCEAF7', fontSize: 15, lineHeight: 21, marginTop: 10, maxWidth: 340 },
});
