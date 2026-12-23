import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import http from '../../../Config/http';
import PantallaPrivadaConOnda from '../../components/PantallaPrivadaConOnda';
type Resultado = {
  horizonteDias: 7 | 30;
  pendiente: number;
  historico: { fecha: string; cantidad: number }[];
  proyeccion: { fecha: string; cantidad: number }[];
  imagen: string;
};
export default function ProyeccionAdministradorScreen() {
  const [dias, setDias] = useState<7 | 30>(7);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    setCargando(true);
    http
      .get(`/reportes/proyeccion-reservas?horizonte=${dias}`)
      .then((r) => setResultado(r.data.body))
      .catch(() => setError('No se pudo calcular la proyección.'))
      .finally(() => setCargando(false));
  }, [dias]);
  return (
    <PantallaPrivadaConOnda style={{ backgroundColor: '#EAF1F8' }}>
      <ScrollView
        style={[styles.root, { backgroundColor: 'transparent' }]}
        contentContainerStyle={styles.contenido}>
      <Text style={styles.ceja}>PLANIFICACIÓN</Text>
      <Text style={styles.titulo}>Proyección de reservas</Text>
      <Text style={styles.descripcion}>
        Regresión lineal calculada con las reservas históricas reales.
      </Text>
      <View style={styles.controles}>
        <Pressable style={[styles.chip, dias === 7 && styles.activo]} onPress={() => setDias(7)}>
          <Text>1 semana</Text>
        </Pressable>
        <Pressable style={[styles.chip, dias === 30 && styles.activo]} onPress={() => setDias(30)}>
          <Text>1 mes</Text>
        </Pressable>
      </View>
      {cargando && <ActivityIndicator color="#2fb676" />}
      {!!error && <Text style={styles.error}>{error}</Text>}
      {resultado && (
        <>
          <Image source={{ uri: resultado.imagen }} style={styles.grafico} />
          <Text style={styles.interpretacion}>
            Tendencia: {resultado.pendiente >= 0 ? 'creciente' : 'decreciente'} (
            {resultado.pendiente} reservas por día). Se muestran {resultado.historico.length} días
            históricos y {resultado.proyeccion.length} días proyectados.
          </Text>
        </>
      )}
      </ScrollView>
    </PantallaPrivadaConOnda>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#EAF1F8' },
  contenido: { padding: 20, paddingTop: 42, paddingBottom: 125 },
  ceja: { color: '#28658E', fontWeight: '800', letterSpacing: 1.5 },
  titulo: { fontSize: 27, fontWeight: '800', color: '#102333', marginTop: 5 },
  descripcion: { color: '#52677A', marginTop: 7 },
  controles: { flexDirection: 'row', gap: 10, marginVertical: 20 },
  chip: {
    padding: 12,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE5EF',
  },
  activo: { backgroundColor: '#172B36' },
  grafico: {
    width: '100%',
    height: 250,
    resizeMode: 'contain',
    backgroundColor: '#edf7f5',
    borderRadius: 12,
  },
  interpretacion: { color: '#52677A', marginTop: 14, lineHeight: 20 },
  error: { color: '#b42318', marginTop: 15 },
});
