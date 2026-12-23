import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StatusBar, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import BotonAnimado from '../../components/BotonAnimado';
import EncabezadoPrivado from '../../components/EncabezadoPrivado';
import PantallaPrivadaConOnda from '../../components/PantallaPrivadaConOnda';
import Saludo from '../../components/Saludo';
import EstacionesService, { EstacionCarga } from '../../../Model/EstacionesService';
import TalleresService, { Taller } from '../../../Model/TalleresService';
import {
  styles,
  BG,
  GREEN,
  BLUE,
  RED,
  WHITE,
  TEXT_MID,
} from '../../../styles/InicioScreen_usuario_vehiculo.styles';
import * as Location from 'expo-location';
import ReflectionCard from '../../components/ReflectionCard';
import { useAuth } from '../../../ViewModel/AuthViewModel';

type Coordenada = { latitude: number; longitude: number };
type Lugar = EstacionCarga | Taller;

function distancia(origen: Coordenada, lugar: Lugar) {
  const latitud = Number(lugar.latitud);
  const longitud = Number(lugar.longitud);
  const dLat = ((latitud - origen.latitude) * Math.PI) / 180;
  const dLon = ((longitud - origen.longitude) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((origen.latitude * Math.PI) / 180) *
      Math.cos((latitud * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function LugarCard({
  lugar,
  origen,
  taller = false,
  onRuta,
  enableReflection,
}: {
  lugar: Lugar;
  origen: Coordenada | null;
  taller?: boolean;
  onRuta: () => void;
  enableReflection: boolean;
}) {
  const km = origen ? distancia(origen, lugar) : null;
  const activo = String(lugar.Estado || '').toLowerCase() === (taller ? 'disponible' : 'activo');
  return (
    <ReflectionCard style={styles.stationCard} enableReflection={enableReflection}>
      <View style={styles.stationCardTop}>
        <View style={styles.stationIconBox}>
          <MaterialCommunityIcons
            name={taller ? 'wrench' : 'ev-station'}
            size={20}
            color={taller ? BLUE : GREEN}
          />
        </View>
        <View style={styles.stationDistanceBox}>
          <Text style={styles.stationDistanceValue}>{km == null ? '—' : km.toFixed(1)}</Text>
          <Text style={styles.stationDistanceUnit}>km</Text>
        </View>
      </View>
      <Text style={styles.stationName} numberOfLines={1}>
        {taller
          ? `Taller #${(lugar as Taller).id_servicio}`
          : `Estación #${(lugar as EstacionCarga).id_estacion}`}
      </Text>
      <View style={styles.cardDivider} />
      <Text style={{ color: '#454545', fontSize: 12, marginTop: 5 }} numberOfLines={2}>
        {lugar.direccion}
      </Text>
      <View style={styles.stationInfoRow}>
        <View
          style={[
            styles.availabilityPill,
            activo ? styles.availabilityPillGreen : styles.availabilityPillRed,
          ]}>
          <View style={[styles.dotStatus, { backgroundColor: activo ? GREEN : RED }]} />
          <Text style={[styles.availabilityText, { color: activo ? GREEN : RED }]}>
            {lugar.Estado || 'Sin estado'}
          </Text>
        </View>
        <Text style={{ color: '#454545', fontSize: 11 }} numberOfLines={1}>
          {lugar.horarios}
        </Text>
      </View>
      <BotonAnimado style={styles.routeBtn} activeOpacity={0.85} onPress={onRuta}>
        <MaterialCommunityIcons name="map-marker-path" size={13} color={WHITE} />
        <Text style={styles.routeBtnText}>Ver ruta</Text>
      </BotonAnimado>
    </ReflectionCard>
  );
}

export default function InicioScreen_usuario_vehiculo() {
  const { esCliente, esComerciante, esAuxiliarVial } = useAuth();
  const enableReflection = esCliente && !esComerciante && !esAuxiliarVial;
  const navigation = useNavigation<any>();
  const [estaciones, setEstaciones] = useState<EstacionCarga[]>([]);
  const [talleres, setTalleres] = useState<Taller[]>([]);
  const [ubicacion, setUbicacion] = useState<Coordenada | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let activo = true;
    Promise.all([
      EstacionesService.obtenerEstaciones(),
      TalleresService.obtenerTalleres(),
      Location.requestForegroundPermissionsAsync().then(async ({ status }) =>
        status === 'granted'
          ? Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High })
          : null
      ),
    ])
      .then(([estacionesDatos, talleresDatos, posicion]) => {
        if (!activo) return;
        setEstaciones(estacionesDatos);
        setTalleres(talleresDatos);
        if (posicion)
          setUbicacion({
            latitude: posicion.coords.latitude,
            longitude: posicion.coords.longitude,
          });
      })
      .catch(() => {
        if (activo) setError('No se pudieron cargar las ubicaciones cercanas.');
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, []);
  const cercanas = useMemo(
    () =>
      [...estaciones]
        .filter(
          (item) => Number.isFinite(Number(item.latitud)) && Number.isFinite(Number(item.longitud))
        )
        .sort((a, b) => (ubicacion ? distancia(ubicacion, a) - distancia(ubicacion, b) : 0))
        .slice(0, 5),
    [estaciones, ubicacion]
  );
  const talleresCercanos = useMemo(
    () =>
      [...talleres]
        .filter(
          (item) => Number.isFinite(Number(item.latitud)) && Number.isFinite(Number(item.longitud))
        )
        .sort((a, b) => (ubicacion ? distancia(ubicacion, a) - distancia(ubicacion, b) : 0))
        .slice(0, 5),
    [talleres, ubicacion]
  );
  return (
    <PantallaPrivadaConOnda style={{ backgroundColor: '#EAF1F8' }}>
      <StatusBar barStyle="light-content" backgroundColor={BG} />
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Saludo />
        </View>
      </View>
      <ScrollView
        style={[styles.scroll, { backgroundColor: 'transparent' }]}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <EncabezadoPrivado
          titulo="Tu mundo, en movimiento."
          descripcion="Encuentra estaciones y talleres reales cerca de tu ubicación."
        />
        {cargando && <ActivityIndicator color={GREEN} style={{ marginVertical: 25 }} />}
        {!!error && <Text style={{ color: RED, marginVertical: 12 }}>{error}</Text>}
        <View style={styles.carouselSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Estaciones cercanas</Text>
            <BotonAnimado
              style={styles.sectionLinkRow}
              onPress={() => navigation.navigate('Estaciones de Carga')}>
              <Text style={styles.sectionLink}>Ver todas</Text>
              <MaterialCommunityIcons name="chevron-right" size={16} color={GREEN} />
            </BotonAnimado>
          </View>
          {!cargando && !error && cercanas.length === 0 ? (
            <Text style={{ color: TEXT_MID, marginTop: 14 }}>
              No hay estaciones con coordenadas disponibles.
            </Text>
          ) : (
            <View style={styles.cardsGrid}>
            {cercanas.map((item) => (
              <LugarCard
                key={item.id_estacion}
                lugar={item}
                origen={ubicacion}
                onRuta={() =>
                  navigation.navigate('Estaciones de Carga', { estacionId: item.id_estacion })
                }
                enableReflection={enableReflection}
              />
            ))}
            </View>
          )}
        </View>
        <View style={styles.carouselSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Talleres autorizados cercanos</Text>
            <BotonAnimado
              style={styles.sectionLinkRow}
              onPress={() => navigation.navigate('Talleres Autorizados')}>
              <Text style={styles.sectionLink}>Ver todos</Text>
              <MaterialCommunityIcons name="chevron-right" size={16} color={BLUE} />
            </BotonAnimado>
          </View>
          {!cargando && !error && talleresCercanos.length === 0 ? (
            <Text style={{ color: TEXT_MID, marginTop: 14 }}>
              No hay talleres con coordenadas disponibles.
            </Text>
          ) : (
            <View style={styles.cardsGrid}>
            {talleresCercanos.map((item) => (
              <LugarCard
                key={item.id_servicio}
                lugar={item}
                origen={ubicacion}
                taller
                onRuta={() =>
                  navigation.navigate('Talleres Autorizados', { tallerId: item.id_servicio })
                }
                enableReflection={enableReflection}
              />
            ))}
            </View>
          )}
        </View>
      </ScrollView>
    </PantallaPrivadaConOnda>
  );
}
