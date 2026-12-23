import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  obtenerProductosPorTienda,
  obtenerTiendasProductos,
  Producto,
} from '../../../Model/ProductosService';
import { imagenDeProducto } from '../../../Utils/imagenesCatalogo';
import ReflectionCard from '../../components/ReflectionCard';
import EncabezadoPrivado from '../../components/EncabezadoPrivado';
import PantallaPrivadaConOnda from '../../components/PantallaPrivadaConOnda';
import { useAuth } from '../../../ViewModel/AuthViewModel';

const TODAS = '__todas__';
const precio = (valor: number) =>
  `${Number(valor).toLocaleString('es-BO', { minimumFractionDigits: 2 })} Bs.`;

function Selector({
  opciones,
  valor,
  cambiar,
}: {
  opciones: string[];
  valor: string;
  cambiar: (v: string) => void;
}) {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <Pressable style={styles.selector} onPress={() => setAbierto(true)}>
        <MaterialCommunityIcons name="store-outline" size={20} color="#172B36" />
        <Text style={styles.selectorTexto}>{valor === TODAS ? 'Todas las tiendas' : valor}</Text>
        <MaterialCommunityIcons name="chevron-down" size={20} color="#172B36" />
      </Pressable>
      <Modal
        transparent
        visible={abierto}
        animationType="fade"
        onRequestClose={() => setAbierto(false)}>
        <Pressable style={styles.overlay} onPress={() => setAbierto(false)}>
          <View style={styles.lista}>
            {[TODAS, ...opciones].map((opcion) => (
              <Pressable
                key={opcion}
                style={styles.opcion}
                onPress={() => {
                  cambiar(opcion);
                  setAbierto(false);
                }}>
                <Text style={styles.opcionTexto}>
                  {opcion === TODAS ? 'Todas las tiendas' : opcion}
                </Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

export default function RepuestosScreen() {
  const { esCliente, esComerciante, esAuxiliarVial } = useAuth();
  const enableReflection = esCliente && !esComerciante && !esAuxiliarVial;
  const [tiendas, setTiendas] = useState<string[]>([]);
  const [seleccion, setSeleccion] = useState(TODAS);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    obtenerTiendasProductos()
      .then(setTiendas)
      .catch(() => setError('No se pudieron cargar las tiendas.'))
      .finally(() => setCargando(false));
  }, []);
  useEffect(() => {
    if (!tiendas.length) return;
    setCargando(true);
    setProductos([]);
    setError('');
    const consulta =
      seleccion === TODAS
        ? Promise.all(tiendas.map(obtenerProductosPorTienda)).then((listas) => listas.flat())
        : obtenerProductosPorTienda(seleccion);
    consulta
      .then(setProductos)
      .catch(() => setError('No se pudieron cargar los productos.'))
      .finally(() => setCargando(false));
  }, [seleccion, tiendas]);

  const grupos = useMemo(
    () =>
      Object.entries(
        productos.reduce<Record<string, Producto[]>>((acc, producto) => {
          (acc[producto.Categoria] ||= []).push(producto);
          return acc;
        }, {})
      ),
    [productos]
  );
  return (
    <PantallaPrivadaConOnda style={{ backgroundColor: '#EAF1F8' }}>
      <ScrollView
        style={[styles.root, { backgroundColor: 'transparent' }]}
        contentContainerStyle={styles.contenido}>
      <EncabezadoPrivado
        titulo="Catálogo de repuestos"
        descripcion="Componentes y accesorios para mantener tu vehículo eléctrico siempre listo."
      />
      <Text style={styles.etiqueta}>Selecciona una tienda</Text>
      <Selector opciones={tiendas} valor={seleccion} cambiar={setSeleccion} />
      {cargando && <ActivityIndicator color="#28658E" style={styles.carga} />}
      {!!error && <Text style={styles.error}>{error}</Text>}
      {!cargando && !error && !productos.length && (
        <Text style={styles.vacio}>No hay ofertas disponibles en las tiendas.</Text>
      )}
      {grupos.map(([categoria, lista]) => (
        <View key={categoria}>
          <Text style={styles.categoria}>{categoria}</Text>
          <View style={styles.grid}>
            {lista.map((producto) => (
              <ReflectionCard
                key={producto.id_Productos}
                enableReflection={enableReflection}
                style={styles.card}
                imageGlow>
                {imagenDeProducto(producto) ? (
                  <Image
                    source={imagenDeProducto(producto)}
                    style={styles.imagen}
                    resizeMode="contain"
                  />
                ) : (
                  <View style={styles.imagenVacia}>
                    <MaterialCommunityIcons name="image-off-outline" size={32} color="#9aa39f" />
                  </View>
                )}
                <Text style={styles.nombre}>{producto.Nombre_Producto}</Text>
                <Text style={styles.precio}>{precio(producto['Precio_Producto_(BS)'])}</Text>
                {seleccion === TODAS && <Text style={styles.tienda}>{producto.Nombre_Tienda}</Text>}
              </ReflectionCard>
            ))}
          </View>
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
  descripcion: { color: '#000000', marginTop: 7, lineHeight: 20 },
  etiqueta: { fontWeight: '700', color: '#102333', marginTop: 22, marginBottom: 7 },
  selector: {
    backgroundColor: '#FFFFFF',
    minHeight: 50,
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  selectorTexto: { flex: 1, color: '#102333' },
  overlay: { flex: 1, backgroundColor: '#0006', justifyContent: 'center', padding: 25 },
  lista: { backgroundColor: '#fff', borderRadius: 14, overflow: 'hidden' },
  opcion: { padding: 16, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#ddd' },
  opcionTexto: { color: '#18212b' },
  carga: { margin: 28 },
  error: { color: '#b42318', marginTop: 16 },
  vacio: { color: '#e5e7eb', textAlign: 'center', marginTop: 30 },
  categoria: { fontSize: 18, fontWeight: '800', color: '#102333', marginTop: 25, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  card: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 14,
    marginBottom: 6,
    minHeight: 238,
  },
  imagen: { width: '100%', height: 130 },
  imagenVacia: {
    height: 130,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3f5f4',
    borderRadius: 10,
  },
  nombre: { color: '#000000', fontWeight: '700', marginTop: 8, minHeight: 38 },
  precio: { color: '#16803D', fontWeight: '800', marginTop: 5 },
  tienda: { color: '#454545', fontSize: 11, marginTop: 5 },
});
