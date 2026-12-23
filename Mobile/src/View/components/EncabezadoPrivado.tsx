import { Text, View } from 'react-native';
import { styles } from '../../styles/EncabezadoPrivado.styles';
import HeaderWave from './HeaderWave';

interface Props {
  titulo: string;
  descripcion: string;
  administrador?: boolean;
}

export default function EncabezadoPrivado({ titulo, descripcion, administrador = false }: Props) {
  return (
    <View style={styles.contenedor}>
      <View style={styles.waveHeader}>
        <View style={styles.textContent}>
          <Text style={styles.etiqueta}>
            QUANTUM / {administrador ? 'ADMINISTRACIÓN' : 'TU ESPACIO'}
          </Text>
          <Text accessibilityRole="header" style={styles.titulo}>
            {titulo}
          </Text>
          <Text style={styles.descripcion}>{descripcion}</Text>
        </View>
        <HeaderWave />
      </View>
    </View>
  );
}
