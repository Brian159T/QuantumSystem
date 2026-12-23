import { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import FooterWave from './FooterWave';

interface Props {
  children: ReactNode;
  style?: ViewStyle;
}

/** Fondo común de las pantallas autenticadas: la onda queda fuera del contenido desplazable. */
export default function PantallaPrivadaConOnda({ children, style }: Props) {
  return (
    <View style={[styles.contenedor, style]}>
      <FooterWave />
      <FooterWave posicion="central" />
      <View style={styles.contenido}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    position: 'relative',
  },
  contenido: {
    flex: 1,
    zIndex: 1,
  },
});
