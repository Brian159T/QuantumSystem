import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import http from '../../../Config/http';
import PantallaPrivadaConOnda from '../../components/PantallaPrivadaConOnda';
type Usuario = { id_usuario: number; nombre_usuario: string; correo: string; id_rol: number };
type Rol = { id_rol: number; Nombre: string };
const nombreRol = (rol: any) => String(rol?.Nombre || rol?.nombre || rol || '');
export default function InterfazAdministradorUsuarios() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [roles, setRoles] = useState<Rol[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [editando, setEditando] = useState<number | null>(null);
  const [form, setForm] = useState({ nombre_usuario: '', correo: '', contrasena: '', id_rol: 2 });
  const cargar = () => {
    setCargando(true);
    Promise.all([http.get('/usuarios'), http.get('/clientes')])
      .then(([u, r]) => {
        setUsuarios(u.data.body);
        setRoles(r.data.body);
      })
      .catch(() => setError('No se pudieron cargar los usuarios.'))
      .finally(() => setCargando(false));
  };
  useEffect(cargar, []);
  const visibles = useMemo(
    () =>
      usuarios.filter((u) =>
        `${u.nombre_usuario} ${u.correo}`.toLowerCase().includes(busqueda.toLowerCase())
      ),
    [usuarios, busqueda]
  );
  const limpiar = () => {
    setEditando(null);
    setForm({ nombre_usuario: '', correo: '', contrasena: '', id_rol: roles[0]?.id_rol || 2 });
  };
  const guardar = async () => {
    setError('');
    try {
      const datos: any = {
        nombre_usuario: form.nombre_usuario.trim(),
        correo: form.correo.trim(),
        id_rol: form.id_rol,
      };
      if (!editando || form.contrasena) datos.contrasena = form.contrasena;
      if (editando) await http.put(`/usuarios/${editando}`, datos);
      else await http.post('/usuarios', datos);
      limpiar();
      cargar();
    } catch (e: any) {
      setError(e?.response?.data?.body || 'No se pudo guardar el usuario.');
    }
  };
  const borrar = (id: number) =>
    Alert.alert('Eliminar usuario', 'Esta acción no se puede deshacer.', [
      { text: 'Cancelar' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await http.delete(`/usuarios/${id}`);
            cargar();
          } catch {
            setError('No se pudo eliminar el usuario.');
          }
        },
      },
    ]);
  return (
    <PantallaPrivadaConOnda style={{ backgroundColor: '#1c1c1c' }}>
      <ScrollView
        style={[styles.root, { backgroundColor: 'transparent' }]}
        contentContainerStyle={styles.contenido}>
      <Text style={styles.ceja}>PANEL DE CONTROL</Text>
      <Text style={styles.titulo}>Usuarios</Text>
      <Text style={styles.descripcion}>Administra cuentas y roles desde la API protegida.</Text>
      <View style={styles.form}>
        {(['nombre_usuario', 'correo', 'contrasena'] as const).map((campo) => (
          <TextInput
            key={campo}
            value={form[campo]}
            onChangeText={(v) => setForm((f) => ({ ...f, [campo]: v }))}
            placeholder={
              campo === 'nombre_usuario'
                ? 'Nombre de usuario'
                : campo === 'correo'
                  ? 'Correo'
                  : 'Contraseña (mínimo 8)'
            }
            secureTextEntry={campo === 'contrasena'}
            style={styles.input}
            autoCapitalize="none"
          />
        ))}
        <Text style={styles.etiqueta}>
          Rol: {nombreRol(roles.find((r) => r.id_rol === form.id_rol)) || 'Selecciona'}
        </Text>
        <View style={styles.roles}>
          {roles.map((rol) => (
            <Pressable
              key={rol.id_rol}
              onPress={() => setForm((f) => ({ ...f, id_rol: rol.id_rol }))}
              style={[styles.rol, form.id_rol === rol.id_rol && styles.rolActivo]}>
              <Text>{nombreRol(rol)}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable style={styles.boton} onPress={() => void guardar()}>
          <Text style={styles.botonTexto}>{editando ? 'Guardar cambios' : 'Crear usuario'}</Text>
        </Pressable>
        {editando && (
          <Pressable onPress={limpiar}>
            <Text style={styles.cancelar}>Cancelar edición</Text>
          </Pressable>
        )}
      </View>
      <TextInput
        value={busqueda}
        onChangeText={setBusqueda}
        placeholder="Buscar por nombre o correo"
        style={styles.input}
      />
      {!!error && <Text style={styles.error}>{error}</Text>}
      {cargando ? (
        <ActivityIndicator color="#2fb676" />
      ) : (
        <FlatList
          data={visibles}
          scrollEnabled={false}
          keyExtractor={(u) => String(u.id_usuario)}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <View style={{ flex: 1 }}>
                <Text style={styles.nombre}>{item.nombre_usuario}</Text>
                <Text>{item.correo}</Text>
                <Text style={styles.rolTexto}>Rol #{item.id_rol}</Text>
              </View>
              <Pressable
                onPress={() => {
                  setEditando(item.id_usuario);
                  setForm({
                    nombre_usuario: item.nombre_usuario,
                    correo: item.correo,
                    contrasena: '',
                    id_rol: item.id_rol,
                  });
                }}>
                <MaterialCommunityIcons name="pencil-outline" size={22} color="#1c1c1c" />
              </Pressable>
              <Pressable onPress={() => borrar(item.id_usuario)}>
                <MaterialCommunityIcons name="trash-can-outline" size={22} color="#b42318" />
              </Pressable>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.vacio}>No hay usuarios para mostrar.</Text>}
        />
      )}
      </ScrollView>
    </PantallaPrivadaConOnda>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#1c1c1c' },
  contenido: { padding: 20, paddingTop: 42, paddingBottom: 125 },
  ceja: { color: '#2fb676', fontWeight: '800', letterSpacing: 1.5 },
  titulo: { fontSize: 27, fontWeight: '800', color: '#EDE6D8', marginTop: 5 },
  descripcion: { color: '#e5e7eb', marginBottom: 18 },
  form: { backgroundColor: '#273531', padding: 15, borderRadius: 14, marginBottom: 15 },
  input: {
    backgroundColor: '#273531',
    borderWidth: 1,
    borderColor: '#9DB69D',
    borderRadius: 9,
    padding: 11,
    marginBottom: 10,
  },
  etiqueta: { color: '#53645d', fontWeight: '700', marginVertical: 8 },
  roles: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  rol: { padding: 9, borderRadius: 8, backgroundColor: '#edf2ef' },
  rolActivo: { backgroundColor: '#9db69d' },
  boton: {
    backgroundColor: '#2fb676',
    padding: 13,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 15,
  },
  botonTexto: { color: '#fff', fontWeight: '800' },
  cancelar: { textAlign: 'center', marginTop: 12, color: '#53645d' },
  error: { color: '#b42318', marginVertical: 12 },
  item: {
    backgroundColor: '#273531',
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  nombre: { fontWeight: '800', color: '#EDE6D8' },
  rolTexto: { color: '#2fb676', marginTop: 4 },
  vacio: { color: '#53645d', textAlign: 'center', margin: 20 },
});
