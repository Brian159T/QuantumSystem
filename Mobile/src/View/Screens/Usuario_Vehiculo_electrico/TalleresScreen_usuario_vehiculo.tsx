import BotonAnimado from '../../components/BotonAnimado';
import EncabezadoPrivado from '../../components/EncabezadoPrivado';
import PantallaPrivadaConOnda from '../../components/PantallaPrivadaConOnda';
import {
  ScrollView,
  Text,
  View,
  StatusBar,
  FlatList,
  TextInput,
  ActivityIndicator,
} from 'react-native';

import React, { useEffect, useRef, useState } from 'react';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import MapView, { Marker, Polyline } from 'react-native-maps';

import useTalleresViewModel from '../../../ViewModel/Usetalleresviewmodel';
import useRutaViewModel from '../../../ViewModel/UseRutaViewModel';
import ReflectionCard from '../../components/ReflectionCard';
import { useAuth } from '../../../ViewModel/AuthViewModel';

import { Taller } from '../../../Model/TalleresService';
import { obtenerTiendasMapa, TiendaMapa } from '../../../Model/ProductosService';

import {
  styles,
  GREEN,
  BLUE,
  ORANGE,
  RED,
  BG,
  WHITE,
  SUBTLE,
  TEXT_MID,
} from '../../../styles/TalleresScreen_usuario_vehiculo.styles';

const TalleresScreen_usuario_vehiculo = ({
  route,
}: {
  route?: { params?: { tallerId?: number } };
}) => {
  const { esCliente, esComerciante, esAuxiliarVial } = useAuth();
  const enableReflection = esCliente && !esComerciante && !esAuxiliarVial;
  const mapaRef = useRef<MapView>(null);
  const [tiendas, setTiendas] = useState<TiendaMapa[]>([]);
  const [tiendaSeleccionada, setTiendaSeleccionada] = useState<TiendaMapa | null>(null);
  // ===================================================
  // VIEWMODEL
  // ===================================================

  const {
    talleres,
    loadingTalleres,
    errorTalleres,

    ubicacionUsuario,
    loadingUbicacion,
    errorUbicacion,

    search,
    setSearch,

    onlyAvailable,
    setOnlyAvailable,

    filteredTalleres,

    totalTalleres,
    disponiblesCount,
    conTelefonoCount,

    seleccionarTaller,

    tallerMasCercano,
    tallerRuta,

    calcularDistancia,
  } = useTalleresViewModel();

  useEffect(() => {
    obtenerTiendasMapa()
      .then(setTiendas)
      .catch(() => setTiendas([]));
  }, []);

  useEffect(() => {
    const id = route?.params?.tallerId;
    if (!id || !talleres.length) return;
    const taller = talleres.find((item) => item.id_servicio === Number(id));
    if (taller) {
      seleccionarTaller(taller);
      mapaRef.current?.animateToRegion(
        {
          latitude: Number(taller.latitud),
          longitude: Number(taller.longitud),
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        },
        500
      );
    }
  }, [route?.params?.tallerId, talleres]);

  const destinoRuta = tiendaSeleccionada
    ? {
        latitude: Number(tiendaSeleccionada.Latitud),
        longitude: Number(tiendaSeleccionada.Longitud),
      }
    : tallerRuta
      ? {
          latitude: Number(tallerRuta.latitud),
          longitude: Number(tallerRuta.longitud),
        }
      : null;

  const { ruta, errorRuta } = useRutaViewModel(ubicacionUsuario, destinoRuta);

  const seleccionarTienda = (tienda: TiendaMapa) => {
    setTiendaSeleccionada(tienda);
    mapaRef.current?.animateToRegion(
      {
        latitude: Number(tienda.Latitud),
        longitude: Number(tienda.Longitud),
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      },
      500
    );
  };

  // ===================================================
  // RENDER TALLER
  // ===================================================

  const renderTaller = ({ item }: { item: Taller }) => {
    const disponible = item.Estado?.toLowerCase() === 'disponible';

    const distancia = ubicacionUsuario
      ? calcularDistancia(
          ubicacionUsuario.latitude,
          ubicacionUsuario.longitude,
          Number(item.latitud),
          Number(item.longitud)
        )
      : null;

    const esMasCercano = tallerMasCercano?.id_servicio === item.id_servicio;

    return (
      <ReflectionCard style={styles.workshopCard} enableReflection={enableReflection}>
        {/* ENCABEZADO */}

        <View style={styles.workshopTopRow}>
          <View style={styles.workshopIconBox}>
            <MaterialCommunityIcons name="wrench" size={20} color={GREEN} />
          </View>

          <View style={{ flex: 1 }}>
            <View style={styles.workshopNameRow}>
              <Text style={styles.workshopName} numberOfLines={1}>
                {`Taller #${item.id_servicio}`}
              </Text>

              {esMasCercano && (
                <View
                  style={{
                    marginLeft: 8,
                    paddingHorizontal: 7,
                    paddingVertical: 3,
                    borderRadius: 10,
                    backgroundColor: `${GREEN}22`,
                  }}>
                  <Text
                    style={{
                      color: GREEN,
                      fontSize: 9,
                      fontWeight: '700',
                    }}>
                    MÁS CERCANO
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.workshopAddressRow}>
              <MaterialCommunityIcons name="map-marker-outline" size={12} color={TEXT_MID} />

              <Text style={styles.workshopAddress} numberOfLines={2}>
                {item.direccion}
              </Text>
            </View>
          </View>
        </View>

        {/* ESTADO Y HORARIO */}

        <View style={styles.cardDivider} />

        <View style={styles.workshopInfoRow}>
          <View
            style={[styles.statusPill, disponible ? styles.statusPillGreen : styles.statusPillRed]}>
            <View
              style={[
                styles.dotStatus,
                {
                  backgroundColor: disponible ? GREEN : RED,
                },
              ]}
            />

            <Text
              style={[
                styles.statusText,
                {
                  color: disponible ? GREEN : RED,
                },
              ]}>
              {item.Estado}
            </Text>
          </View>

          <View style={styles.waitPill}>
            <MaterialCommunityIcons name="clock-outline" size={11} color={ORANGE} />

            <Text style={styles.waitPillText} numberOfLines={1}>
              {item.horarios}
            </Text>
          </View>
        </View>

        {/* DISTANCIA */}

        {distancia !== null && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginTop: 10,
            }}>
            <MaterialCommunityIcons name="map-marker-distance" size={15} color={GREEN} />

            <Text
              style={[
                styles.workshopAddress,
                {
                  marginLeft: 6,
                  color: GREEN,
                },
              ]}>
              {`${distancia.toFixed(2)} km desde tu ubicación`}
            </Text>
          </View>
        )}

        {/* TELÉFONO */}

        {item.telefono && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginTop: 10,
            }}>
            <MaterialCommunityIcons name="phone-outline" size={14} color={TEXT_MID} />

            <Text style={[styles.workshopAddress, { marginLeft: 6 }]}>{item.telefono}</Text>
          </View>
        )}

        {/* COORDENADAS */}

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginTop: 8,
          }}>
          <MaterialCommunityIcons name="crosshairs-gps" size={14} color={GREEN} />

          <Text style={[styles.workshopAddress, { marginLeft: 6 }]}>
            {`${Number(item.latitud).toFixed(6)}, ${Number(item.longitud).toFixed(6)}`}
          </Text>
        </View>

        {/* BOTÓN VER EN MAPA */}

        <View style={styles.workshopFooter}>
          <View style={styles.workshopFooterLeft}>
            <MaterialCommunityIcons name="wrench-outline" size={14} color={GREEN} />

            <Text style={styles.workshopRating}>{'Servicio de reparación'}</Text>
          </View>

          <BotonAnimado
            style={styles.appointmentBtn}
            activeOpacity={0.85}
            onPress={() => {
              setTiendaSeleccionada(null);
              seleccionarTaller(item);
            }}>
            <MaterialCommunityIcons name="map-marker-path" size={13} color={WHITE} />

            <Text style={styles.appointmentBtnText}>{'Ver ruta'}</Text>
          </BotonAnimado>
        </View>
      </ReflectionCard>
    );
  };

  // ===================================================
  // PANTALLA
  // ===================================================

  return (
    <PantallaPrivadaConOnda style={{ backgroundColor: '#EAF1F8' }}>
      <StatusBar barStyle="light-content" backgroundColor={BG} />

      {/* HEADER */}

      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerSub}>{'SOPORTE TÉCNICO'}</Text>

          <Text style={styles.headerTitle}>{'Talleres Autorizados'}</Text>
        </View>
      </View>

      <ScrollView
        style={[styles.scroll, { backgroundColor: 'transparent' }]}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <EncabezadoPrivado
          titulo="Cuidamos cada recorrido."
          descripcion="Encuentra talleres autorizados y consulta sus servicios y disponibilidad."
        />

        {/* BUSCADOR */}

        <View style={styles.searchSection}>
          <View style={styles.searchBar}>
            <MaterialCommunityIcons name="magnify" size={18} color={TEXT_MID} />

            <TextInput
              placeholder="Buscar por dirección..."
              placeholderTextColor={TEXT_MID}
              value={search}
              onChangeText={setSearch}
              style={styles.searchInput}
            />
          </View>
        </View>

        {/* MAPA */}

        <View style={styles.mapContainer}>
          {loadingTalleres || loadingUbicacion ? (
            <View
              style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
              }}>
              <ActivityIndicator size="large" color={GREEN} />

              <Text
                style={{
                  color: WHITE,
                  marginTop: 10,
                }}>
                {'Obteniendo ubicación...'}
              </Text>
            </View>
          ) : errorTalleres || errorUbicacion ? (
            <View
              style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
                padding: 20,
              }}>
              <MaterialCommunityIcons name="alert-circle-outline" size={35} color={RED} />

              <Text
                style={{
                  color: WHITE,
                  marginTop: 10,
                  textAlign: 'center',
                }}>
                {errorTalleres || errorUbicacion}
              </Text>
            </View>
          ) : ubicacionUsuario ? (
            <MapView
              ref={mapaRef}
              style={styles.map}

              initialRegion={{
                latitude: ubicacionUsuario.latitude,

                longitude: ubicacionUsuario.longitude,

                latitudeDelta: 0.04,
                longitudeDelta: 0.04,
              }}

              showsUserLocation

              showsMyLocationButton

              showsCompass

              showsTraffic={false}>
              {/* MARCADORES DE TALLERES */}

              {talleres.map((taller) => {
                const latitude = Number(taller.latitud);

                const longitude = Number(taller.longitud);

                if (isNaN(latitude) || isNaN(longitude)) {
                  return null;
                }

                const seleccionado =
                  !tiendaSeleccionada && tallerRuta?.id_servicio === taller.id_servicio;

                return (
                  <Marker
                    key={taller.id_servicio}

                    coordinate={{
                      latitude,
                      longitude,
                    }}

                    title={`Taller #${taller.id_servicio}`}

                    description={taller.direccion}

                    onPress={() => {
                      setTiendaSeleccionada(null);
                      seleccionarTaller(taller);
                    }}>
                    <View
                      style={[
                        styles.marker,

                        seleccionado && {
                          transform: [{ scale: 1.25 }],
                        },
                      ]}>
                      <MaterialCommunityIcons
                        name="wrench"
                        size={seleccionado ? 28 : 24}
                        color={WHITE}
                      />
                    </View>
                  </Marker>
                );
              })}

              {tiendas.map((tienda) => {
                const latitude = Number(tienda.Latitud);
                const longitude = Number(tienda.Longitud);
                if (isNaN(latitude) || isNaN(longitude)) return null;
                const seleccionada =
                  tiendaSeleccionada?.Nombre_Tienda === tienda.Nombre_Tienda &&
                  tiendaSeleccionada.Latitud === tienda.Latitud &&
                  tiendaSeleccionada.Longitud === tienda.Longitud;
                return (
                  <Marker
                    key={`tienda-${tienda.Nombre_Tienda}-${latitude}-${longitude}`}
                    coordinate={{ latitude, longitude }}
                    title={tienda.Nombre_Tienda}
                    description={`${tienda.productosDisponibles} productos disponibles`}
                    onPress={() => seleccionarTienda(tienda)}>
                    <View
                      style={[
                        styles.marker,
                        { backgroundColor: '#f59e0b' },
                        seleccionada && { transform: [{ scale: 1.25 }] },
                      ]}>
                      <MaterialCommunityIcons
                        name="store"
                        size={seleccionada ? 28 : 24}
                        color={WHITE}
                      />
                    </View>
                  </Marker>
                );
              })}

              {/* RUTA AL TALLER SELECCIONADO */}

              {ruta && !errorRuta && (
                <Polyline
                  coordinates={ruta.coordenadas}

                  strokeColor={GREEN}
                  strokeWidth={5}
                />
              )}
            </MapView>
          ) : null}
        </View>

        {/* ESTADÍSTICAS (derivadas de datos reales) */}

        {(tallerRuta || tiendaSeleccionada) && (
          <View
            style={{
              marginTop: 12,
              padding: 14,
              borderRadius: 14,
              backgroundColor: `${GREEN}12`,
              borderWidth: 1,
              borderColor: `${GREEN}30`,
            }}>
            <Text style={{ color: WHITE, fontWeight: '700' }}>
              {tiendaSeleccionada
                ? tiendaSeleccionada.Nombre_Tienda
                : `Taller #${tallerRuta?.id_servicio}`}
            </Text>
            {ruta && !errorRuta ? (
              <Text
                style={{
                  color: TEXT_MID,
                  marginTop: 6,
                }}>{`${ruta.distanciaKm.toFixed(2)} km · ${Math.round(ruta.duracionMin ?? 0)} min en auto`}</Text>
            ) : (
              <Text style={{ color: TEXT_MID, marginTop: 6 }}>
                {errorRuta || 'Calculando ruta por calles...'}
              </Text>
            )}
          </View>
        )}

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={[styles.statIconBox, { backgroundColor: `${GREEN}18` }]}>
              <MaterialCommunityIcons name="wrench-outline" size={18} color={GREEN} />
            </View>

            <Text style={styles.statValue}>{totalTalleres}</Text>

            <Text style={styles.statLabel}>{'Talleres'}</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconBox, { backgroundColor: `${BLUE}18` }]}>
              <MaterialCommunityIcons name="check-circle-outline" size={18} color={BLUE} />
            </View>

            <Text style={styles.statValue}>{disponiblesCount}</Text>

            <Text style={styles.statLabel}>{'Disponibles'}</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconBox, { backgroundColor: `${ORANGE}18` }]}>
              <MaterialCommunityIcons name="phone-outline" size={18} color={ORANGE} />
            </View>

            <Text style={styles.statValue}>{conTelefonoCount}</Text>

            <Text style={styles.statLabel}>{'Con teléfono'}</Text>
          </View>
        </View>

        {/* TOGGLE SOLO DISPONIBLES */}

        <View style={styles.filterSection}>
          <BotonAnimado
            style={styles.openToggle}
            onPress={() => setOnlyAvailable(!onlyAvailable)}
            activeOpacity={0.85}>
            <View style={[styles.checkbox, onlyAvailable && styles.checkboxActive]}>
              {onlyAvailable && <MaterialCommunityIcons name="check" size={12} color={WHITE} />}
            </View>

            <Text style={styles.openToggleText}>{'Mostrar solo talleres disponibles'}</Text>
          </BotonAnimado>
        </View>

        {/* LISTA DE TALLERES */}

        <View style={styles.listSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{'Talleres'}</Text>

            <Text style={styles.resultsCount}>{`${filteredTalleres.length} resultados`}</Text>
          </View>

          {loadingTalleres ? (
            <View
              style={{
                paddingVertical: 40,
                alignItems: 'center',
              }}>
              <ActivityIndicator size="large" color={GREEN} />

              <Text
                style={{
                  color: TEXT_MID,
                  marginTop: 10,
                }}>
                {'Cargando talleres...'}
              </Text>
            </View>
          ) : errorTalleres ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="alert-circle-outline" size={32} color={RED} />

              <Text style={styles.emptyStateText}>{errorTalleres}</Text>
            </View>
          ) : filteredTalleres.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="wrench-outline" size={32} color={SUBTLE} />

              <Text style={styles.emptyStateText}>
                {'No encontramos talleres con estos filtros'}
              </Text>
            </View>
          ) : (
            <FlatList
              data={filteredTalleres}
              keyExtractor={(item) => String(item.id_servicio)}
              renderItem={renderTaller}
              scrollEnabled={false}
              contentContainerStyle={{ gap: 12 }}
            />
          )}
        </View>
      </ScrollView>
    </PantallaPrivadaConOnda>
  );
};

export default TalleresScreen_usuario_vehiculo;
