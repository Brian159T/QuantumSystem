import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  AsistenciaVial,
  obtenerAsistenciasDisponibles,
} from '../../../Model/AsistenciasVialesService';
import { imagenDeAsistencia } from '../../../Utils/imagenesCatalogo';
import ReflectionCard from '../../components/ReflectionCard';
import EncabezadoPrivado from '../../components/EncabezadoPrivado';
import PantallaPrivadaConOnda from '../../components/PantallaPrivadaConOnda';
import { useAuth } from '../../../ViewModel/AuthViewModel';

export default function AsistenciaVialScreen() {
  const { esCliente, esComerciante, esAuxiliarVial } = useAuth();
  const enableReflection = esCliente && !esComerciante && !esAuxiliarVial;
  const [servicios, setServicios] = useState<AsistenciaVial[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    obtenerAsistenciasDisponibles()
      .then(setServicios)
      .catch(() => setError('No se pudieron cargar los servicios.'))
      .finally(() => setCargando(false));
  }, []);
  const empresas = [...new Set(servicios.map((servicio) => servicio.Nombre_Empresa))];
  return (
    <PantallaPrivadaConOnda style={{ backgroundColor: '#EAF1F8' }}>
      <ScrollView
        style={[styles.root, { backgroundColor: 'transparent' }]}
        contentContainerStyle={styles.contenido}>
      <EncabezadoPrivado
        titulo="Asistencia Vial"
        descripcion="Servicios disponibles para ayudarte cuando más lo necesites."
      />
      {cargando && <ActivityIndicator color="#2fb676" style={styles.carga} />}
      {!!error && <Text style={styles.error}>{error}</Text>}
      {!cargando && !servicios.length && !error && (
        <Text style={styles.vacio}>No hay servicios disponibles.</Text>
      )}
      {empresas.map((empresa) => (
        <View key={empresa}>
          <Text style={styles.empresa}>
            <MaterialCommunityIcons name="shield-car" size={20} color="#2fb676" /> {empresa}
          </Text>
          {servicios
            .filter((servicio) => servicio.Nombre_Empresa === empresa)
            .map((servicio) => (
              <ReflectionCard
                style={styles.card}
                key={servicio.id_asistencia_vial}
                enableReflection={enableReflection}
                imageGlow>
                {imagenDeAsistencia(servicio) ? (
                  <Image
                    source={imagenDeAsistencia(servicio)}
                    style={styles.imagen}
                    resizeMode="cover"
                  />
                ) : null}
                <Text style={styles.nombre}>{servicio.Servicio}</Text>
                <Text style={styles.precio}>
                  {Number(servicio.Precio_Bs).toLocaleString('es-BO')} Bs.
                </Text>
                <Text style={styles.contacto}>
                  <MaterialCommunityIcons name="phone-outline" size={16} />{' '}
                  {servicio.Nro_de_celular}
                </Text>
              </ReflectionCard>
            ))}
        </View>
      ))}
      </ScrollView>
    </PantallaPrivadaConOnda>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#EAF1F8' },
  contenido: { padding: 20, paddingTop: 42, paddingBottom: 125 },
  ceja: { color: '#28658E', fontWeight: '800', letterSpacing: 1.5 },
  titulo: { fontSize: 27, fontWeight: '800', color: '#102333', marginTop: 5 },
  descripcion: { color: '#52677A', marginTop: 7, lineHeight: 20 },
  carga: { margin: 28 },
  error: { color: '#b42318', marginTop: 16 },
  vacio: { color: '#53645d', textAlign: 'center', marginTop: 30 },
  empresa: { color: '#102333', fontSize: 18, fontWeight: '800', marginTop: 26, marginBottom: 10 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#DCE5EF',
  },
  imagen: { height: 145, width: '100%', borderRadius: 10, marginBottom: 10 },
  nombre: { color: '#000000', fontSize: 16, fontWeight: '800' },
  precio: { color: '#16803D', fontWeight: '800', marginTop: 7 },
  contacto: { color: '#454545', marginTop: 8 },
});
