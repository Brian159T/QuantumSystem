import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../../../ViewModel/AuthViewModel';
import PantallaPrivadaConOnda from '../../components/PantallaPrivadaConOnda';
import {
  actualizarProducto,
  crearProducto,
  DatosProducto,
  eliminarProducto,
  obtenerMisProductos,
  Producto,
} from '../../../Model/ProductosService';
import {
  actualizarAsistencia,
  AsistenciaVial,
  crearAsistencia,
  DatosAsistenciaVial,
  eliminarAsistencia,
  obtenerMisAsistencias,
} from '../../../Model/AsistenciasVialesService';

const CATEGORIAS = [
  'Exclusivos de vehículos eléctricos',
  'Carrocería e iluminación',
  'Accesorios de carga',
];
const REPUESTOS = [
  'Batería de tracción',
  'Módulos de batería',
  'Motor eléctrico',
  'Controlador del motor',
  'Cargador a bordo (OBC)',
  'Convertidor DC-DC',
  'BMS (Sistema de gestión de batería)',
  'Puerto de carga',
  'Contactor eléctrico',
  'Fusibles de potencia',
  'Arnés de cables eléctricos',
  'Sensor de temperatura',
  'Faros delanteros LED',
  'Luces traseras LED',
  'Espejos retrovisores',
  'Parachoques delantero',
  'Parachoques trasero',
  'Manijas de puertas',
  'Parabrisas',
  'Vidrios laterales',
  'Guardabarros',
  'Elevadores de ventanas',
  'Cargador portátil',
  'Cable de carga',
  'Adaptador de carga',
  'Estación de carga doméstica (Wallbox)',
  'Conector de carga',
  'Protector del puerto de carga',
];
const SERVICIOS = [
  'Traslado a la estación de carga más cercana',
  'Servicio móvil para neumáticos',
  'Coordinación con taller autorizado',
  'Traslado a taller autorizado',
];
const Campo = ({ label, value, setValue, keyboardType = 'default' }: any) => (
  <View style={styles.campo}>
    <Text style={styles.etiqueta}>{label}</Text>
    <TextInput
      value={value}
      onChangeText={setValue}
      style={styles.input}
      keyboardType={keyboardType}
    />
  </View>
);

function SelectorOpciones({
  label,
  valor,
  opciones,
  onChange,
}: {
  label: string;
  valor: string;
  opciones: string[];
  onChange: (valor: string) => void;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <View style={styles.campo}>
      <Text style={styles.etiqueta}>{label}</Text>
      <Pressable style={styles.selector} onPress={() => setVisible(true)}>
        <Text style={{ flex: 1 }} numberOfLines={2}>
          {valor || 'Selecciona una opción'}
        </Text>
        <MaterialCommunityIcons name="chevron-down" size={20} />
      </Pressable>
      <Modal
        transparent
        visible={visible}
        animationType="fade"
        onRequestClose={() => setVisible(false)}>
        <Pressable style={styles.modalFondo} onPress={() => setVisible(false)}>
          <View style={styles.modalLista}>
            <ScrollView>
              {opciones.map((opcion) => (
                <Pressable
                  key={opcion}
                  style={styles.modalOpcion}
                  onPress={() => {
                    onChange(opcion);
                    setVisible(false);
                  }}>
                  <Text>{opcion}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

export default function GestionCatalogoScreen({ asistencia = false }: { asistencia?: boolean }) {
  const { esComerciante, esAuxiliarVial } = useAuth();
  const autorizado = asistencia ? esAuxiliarVial : esComerciante;
  const [productos, setProductos] = useState<Producto[]>([]);
  const [asistencias, setAsistencias] = useState<AsistenciaVial[]>([]);
  const [editando, setEditando] = useState<number | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [nombreTienda, setNombreTienda] = useState('');
  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState(CATEGORIAS[0]);
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('');
  const [empresa, setEmpresa] = useState('');
  const [servicio, setServicio] = useState(SERVICIOS[0]);
  const [celular, setCelular] = useState('');
  const cargar = () => {
    setCargando(true);
    (asistencia
      ? obtenerMisAsistencias().then(setAsistencias)
      : obtenerMisProductos().then(setProductos)
    )
      .catch(() => setError('No se pudo cargar tu catálogo.'))
      .finally(() => setCargando(false));
  };
  useEffect(cargar, [asistencia]);
  const limpiar = () => {
    setEditando(null);
    setNombreTienda('');
    setNombre('');
    setCategoria(CATEGORIAS[0]);
    setPrecio('');
    setStock('');
    setEmpresa('');
    setServicio(SERVICIOS[0]);
    setCelular('');
  };
  const guardar = async () => {
    setError('');
    setGuardando(true);
    try {
      if (asistencia) {
        const datos: DatosAsistenciaVial = {
          Nombre_Empresa: empresa.trim(),
          Servicio: servicio,
          Precio_Bs: Number(precio),
          Nro_de_celular: celular.trim(),
        };
        if (editando) await actualizarAsistencia(editando, datos);
        else await crearAsistencia(datos);
      } else {
        const datos: DatosProducto = {
          Nombre_Tienda: nombreTienda.trim(),
          Nombre_Producto: nombre.trim(),
          Categoria: categoria,
          'Precio_Producto_(BS)': Number(precio),
          Stock: Number(stock),
          Disponible: Number(stock) > 0,
          Latitud: null,
          Longitud: null,
        };
        if (editando) await actualizarProducto(editando, datos);
        else await crearProducto(datos);
      }
      limpiar();
      cargar();
    } catch (e: any) {
      setError(e?.response?.data?.body || 'Revisa los datos e inténtalo nuevamente.');
    } finally {
      setGuardando(false);
    }
  };
  const editarProducto = (item: Producto) => {
    setEditando(item.id_Productos);
    setNombreTienda(item.Nombre_Tienda);
    setNombre(item.Nombre_Producto);
    setCategoria(item.Categoria);
    setPrecio(String(item['Precio_Producto_(BS)']));
    setStock(String(item.Stock));
  };
  const editarAsistencia = (item: AsistenciaVial) => {
    setEditando(item.id_asistencia_vial);
    setEmpresa(item.Nombre_Empresa);
    setServicio(item.Servicio);
    setPrecio(String(item.Precio_Bs));
    setCelular(item.Nro_de_celular);
  };
  const borrar = (id: number) =>
    Alert.alert('Confirmar eliminación', 'Esta acción no se puede deshacer.', [
      { text: 'Cancelar' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            asistencia ? await eliminarAsistencia(id) : await eliminarProducto(id);
            cargar();
          } catch {
            setError('No se pudo eliminar el registro.');
          }
        },
      },
    ]);
  if (!autorizado)
    return (
      <PantallaPrivadaConOnda style={{ backgroundColor: '#EAF1F8' }}>
        <Text style={styles.denegado}>No tienes permiso para gestionar este catálogo.</Text>
      </PantallaPrivadaConOnda>
    );
  return (
    <PantallaPrivadaConOnda style={{ backgroundColor: '#EAF1F8' }}>
      <ScrollView
        style={[styles.root, { backgroundColor: 'transparent' }]}
        contentContainerStyle={styles.contenido}>
      <Text style={styles.ceja}>GESTIÓN PRIVADA</Text>
      <Text style={styles.titulo}>
        {asistencia ? 'Gestión de Asistencia Vial' : 'Gestión de Repuestos'}
      </Text>
      <Text style={styles.descripcion}>
        Solo puedes administrar los registros asociados a tu cuenta.
      </Text>
      <View style={styles.form}>
        {asistencia ? (
          <>
            <Campo label="Nombre de la empresa" value={empresa} setValue={setEmpresa} />
            <SelectorOpciones
              label="Servicio"
              valor={servicio}
              opciones={SERVICIOS}
              onChange={setServicio}
            />
          </>
        ) : (
          <>
            <Campo label="Nombre de la tienda" value={nombreTienda} setValue={setNombreTienda} />
            <SelectorOpciones
              label="Nombre del repuesto"
              valor={nombre}
              opciones={[...new Set([nombre, ...REPUESTOS].filter(Boolean))]}
              onChange={(valor) => {
                setNombre(valor);
                if (
                  [
                    'Bater',
                    'Módulos',
                    'Motor',
                    'Controlador',
                    'BMS',
                    'Fusible',
                    'Arnés',
                    'Sensor',
                    'Convertidor',
                    'Contactor',
                  ].some((texto) => valor.includes(texto))
                )
                  setCategoria(CATEGORIAS[0]);
                else if (
                  [
                    'Faros',
                    'Luces',
                    'Espejos',
                    'Parachoques',
                    'Manijas',
                    'Parabrisas',
                    'Vidrios',
                    'Guardabarros',
                    'Elevadores',
                  ].some((texto) => valor.includes(texto))
                )
                  setCategoria(CATEGORIAS[1]);
                else setCategoria(CATEGORIAS[2]);
              }}
            />
            <Text style={styles.etiqueta}>Categoría</Text>
            <Pressable
              style={styles.selector}
              onPress={() =>
                setCategoria(CATEGORIAS[(CATEGORIAS.indexOf(categoria) + 1) % CATEGORIAS.length])
              }>
              <Text>{categoria}</Text>
              <MaterialCommunityIcons name="chevron-down" size={20} />
            </Pressable>
          </>
        )}
        <Campo
          label="Precio (Bs.)"
          value={precio}
          setValue={setPrecio}
          keyboardType="decimal-pad"
        />
        {asistencia ? (
          <Campo
            label="Número de celular"
            value={celular}
            setValue={setCelular}
            keyboardType="phone-pad"
          />
        ) : (
          <Campo label="Stock" value={stock} setValue={setStock} keyboardType="number-pad" />
        )}
        <Pressable style={styles.boton} onPress={() => void guardar()} disabled={guardando}>
          <Text style={styles.botonTexto}>
            {guardando ? 'Guardando...' : editando ? 'Guardar cambios' : 'Registrar'}
          </Text>
        </Pressable>
        {editando && (
          <Pressable onPress={limpiar}>
            <Text style={styles.cancelar}>Cancelar edición</Text>
          </Pressable>
        )}
      </View>
      {!!error && <Text style={styles.error}>{error}</Text>}
      <Text style={styles.subtitulo}>{asistencia ? 'Mis servicios' : 'Mis repuestos'}</Text>
      {cargando ? (
        <ActivityIndicator color="#28658E" />
      ) : (
        (asistencia ? asistencias : productos).map((item: any) => (
          <View style={styles.item} key={item.id_asistencia_vial || item.id_Productos}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemNombre}>
                {asistencia ? item.Servicio : item.Nombre_Producto}
              </Text>
              <Text style={styles.itemDetalle}>
                {asistencia ? item.Nombre_Empresa : `${item.Nombre_Tienda} · Stock: ${item.Stock}`}
              </Text>
              <Text style={styles.itemPrecio}>
                {Number(asistencia ? item.Precio_Bs : item['Precio_Producto_(BS)']).toLocaleString(
                  'es-BO'
                )}{' '}
                Bs.
              </Text>
            </View>
            <Pressable onPress={() => (asistencia ? editarAsistencia(item) : editarProducto(item))}>
              <MaterialCommunityIcons name="pencil-outline" size={22} color="#172B36" />
            </Pressable>
            <Pressable
              onPress={() => borrar(asistencia ? item.id_asistencia_vial : item.id_Productos)}>
              <MaterialCommunityIcons name="trash-can-outline" size={22} color="#b42318" />
            </Pressable>
          </View>
        ))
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
  form: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 15,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#DCE5EF',
  },
  campo: { marginBottom: 12 },
  etiqueta: { color: '#52677A', fontWeight: '700', marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#DCE5EF',
    borderRadius: 12,
    padding: 11,
    color: '#102333',
    backgroundColor: '#F4F7FB',
  },
  selector: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: '#DCE5EF',
    borderRadius: 9,
    padding: 11,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalFondo: { flex: 1, backgroundColor: '#0006', justifyContent: 'center', padding: 22 },
  modalLista: { maxHeight: '78%', backgroundColor: '#fff', borderRadius: 14, overflow: 'hidden' },
  modalOpcion: {
    padding: 15,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#d4ddd8',
  },
  boton: {
    backgroundColor: '#172B36',
    borderRadius: 9,
    padding: 13,
    alignItems: 'center',
    marginTop: 5,
  },
  botonTexto: { color: '#fff', fontWeight: '800' },
  cancelar: { color: '#53645d', textAlign: 'center', marginTop: 12 },
  error: { color: '#b42318', marginTop: 14 },
  subtitulo: { fontSize: 20, fontWeight: '800', color: '#102333', marginTop: 25, marginBottom: 10 },
  item: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  itemNombre: { fontWeight: '800', color: '#102333' },
  itemDetalle: { color: '#52677A', marginTop: 3 },
  itemPrecio: { color: '#16803D', fontWeight: '800', marginTop: 5 },
  denegado: { margin: 30, color: '#b42318', fontWeight: '700' },
});
