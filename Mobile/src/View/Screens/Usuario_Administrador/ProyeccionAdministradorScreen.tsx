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
    <ScrollView style={styles.root} contentContainerStyle={styles.contenido}>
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
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#1c1c1c' },
  contenido: { padding: 20, paddingTop: 42, paddingBottom: 125 },
  ceja: { color: '#2fb676', fontWeight: '800', letterSpacing: 1.5 },
  titulo: { fontSize: 27, fontWeight: '800', color: '#EDE6D8', marginTop: 5 },
  descripcion: { color: '#e5e7eb', marginTop: 7 },
  controles: { flexDirection: 'row', gap: 10, marginVertical: 20 },
  chip: { padding: 12, borderRadius: 9, backgroundColor: '#273531' },
  activo: { backgroundColor: '#9db69d' },
  grafico: {
    width: '100%',
    height: 250,
    resizeMode: 'contain',
    backgroundColor: '#edf7f5',
    borderRadius: 12,
  },
  interpretacion: { color: '#e5e7eb', marginTop: 14, lineHeight: 20 },
  error: { color: '#b42318', marginTop: 15 },
});
