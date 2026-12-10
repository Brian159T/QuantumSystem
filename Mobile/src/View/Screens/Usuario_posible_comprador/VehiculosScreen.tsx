import BotonAnimado from '../../components/BotonAnimado';
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  StatusBar,
  FlatList,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
  ActivityIndicator,
  ImageSourcePropType,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import LoginButton from '../../components/LoginButton';
import VehiculosService, { Vehiculo } from '../../../Model/VehiculosService';
import ColoresService, { Color } from '../../../Model/ColoresService';
import {
  styles,
  GREEN,
  BLUE,
  BG_DARK,
  WHITE,
  TEXT_SOFT,
} from '../../../styles/VehiculosScreen.styles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SPEC_CARD_WIDTH = SCREEN_WIDTH - 40;
const DETAIL_CAROUSEL_WIDTH = SCREEN_WIDTH - 72;

type CarColor = { id_color?: number; name: string; hex: string };
type InvitadoTabParamList = {
  Inicio: undefined;
  Vehiculos: undefined;
  Reservas: { modelo: string; colorId?: number };
};
type CarModel = {
  id: string;
  name: string;
  subtitle: string;
  price: string;
  range: string;
  battery: string;
  topSpeed: string;
  charge: string;
  seats: string;
  drive: string;
  photoUrl: ImageSourcePropType | null;
  photoGallery: ImageSourcePropType[];
  colors: CarColor[];
};

const FOTOS_VEHICULOS = {
  equte: require('../../../../assets/Equte/Equte completo blanco.png'),
  nexus: require('../../../../assets/Nexus/nexus plus blanco.jpeg'),
  e4: require('../../../../assets/E4/E4 Montanero portada 4.png'),
  streetHunterPro: require('../../../../assets/TSSTREETHUNTERPRO/ts street hunter pro.png'),
  streetHunter: require('../../../../assets/ts street hunter/TS Street Hunter.png'),
  trooper: require('../../../../assets/Trooper/DSC_5125.jpg'),
};

const GALERIAS_VEHICULOS: Record<string, ImageSourcePropType[]> = {
  equte: [
    require('../../../../assets/Equte/Equte blanco copy.png'),
    require('../../../../assets/Equte/Equte botones copy 2.png'),
    require('../../../../assets/Equte/Equte gris copy.png'),
    require('../../../../assets/Equte/Equte palanca copy 2.png'),
    require('../../../../assets/Equte/Equte pantalla copy 2.png'),
    require('../../../../assets/Equte/Equte volante copy 2.png'),
  ],
  nexus: [
    require('../../../../assets/Nexus/DSC_6437.jpg'),
    require('../../../../assets/Nexus/DSC_6448.jpg'),
    require('../../../../assets/Nexus/DSC_6474.jpg'),
    require('../../../../assets/Nexus/DSC_6505.jpg'),
    require('../../../../assets/Nexus/Volante nexus plus.png'),
    require('../../../../assets/Nexus/Caja nexus plus.png'),
  ],
  e4: [
    require('../../../../assets/E4/E4 blanca.png'),
    require('../../../../assets/E4/E4 Gris claro.png'),
    require('../../../../assets/E4/E4 Montanero Botones 2.png'),
    require('../../../../assets/E4/E4 Montanero botones.png'),
    require('../../../../assets/E4/E4 Montanero conector.png'),
  ],
  streetHunterPro: [
    require('../../../../assets/TSSTREETHUNTERPRO/ts street hunter pro (doble batería).png'),
    require('../../../../assets/TSSTREETHUNTERPRO/ts street hunter pro.png'),
    require('../../../../assets/TSSTREETHUNTERPRO/ts street hunter pro rueda piscina.webp'),
  ],
  streetHunter: [
    require('../../../../assets/ts street hunter/6-4.webp'),
    require('../../../../assets/ts street hunter/rueda atras.webp'),
    require('../../../../assets/ts street hunter/Transmision.webp'),
    require('../../../../assets/ts street hunter/ts-street-hunter-pro-1-1.webp'),
  ],
  trooper: [
    require('../../../../assets/Trooper/DSC_3827.jpg'),
    require('../../../../assets/Trooper/DSC_3831.jpg'),
    require('../../../../assets/Trooper/DSC_3835.jpg'),
    require('../../../../assets/Trooper/DSC_3848.jpg'),
  ],
};

const HEX_POR_NOMBRE: Record<string, string> = {
  Blanco: '#f0f4ff',
  Negro: '#0a1628',
  Gris: '#9ca3af',
  Rojo: '#dc2626',
  Azul: '#1e4fd8',
  Verde: '#2fb676',
  Amarillo: '#facc15',
};

function formatearPrecio(precio: number | null | undefined): string {
  const valor = Number(precio);
  return Number.isNaN(valor) ? '—' : `$${valor.toLocaleString('en-US')}`;
}

function vehiculoColors(v: Vehiculo, colorPorId: Map<number, CarColor>): CarColor[] {
  const colorsApi = v.colores?.filter((c) => c && c.id_color != null);
  if (colorsApi && colorsApi.length > 0) {
    return colorsApi.map((c) => ({
      id_color: c.id_color,
      name: c.Color,
      hex: HEX_POR_NOMBRE[c.Color] || '#94a3b8',
    }));
  }
  const colorBase = v.id_color != null ? colorPorId.get(v.id_color) : undefined;
  return colorBase ? [colorBase] : [];
}

function normalizarNombreModelo(nombre: string): string {
  return nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toUpperCase();
}

function obtenerFotoVehiculo(nombre: string): ImageSourcePropType | null {
  const modelo = normalizarNombreModelo(nombre);
  if (modelo.includes('EQUTE') || modelo.includes('DRIFT')) return FOTOS_VEHICULOS.equte;
  if (modelo.includes('NEXUS') || modelo.includes('APEX')) return FOTOS_VEHICULOS.nexus;
  if (modelo.includes('E4') || modelo.includes('MONTA') || modelo.includes('NOVA')) {
    return FOTOS_VEHICULOS.e4;
  }
  if (modelo.includes('STREET HUNTER PRO')) return FOTOS_VEHICULOS.streetHunterPro;
  if (modelo.includes('STREET HUNTER')) return FOTOS_VEHICULOS.streetHunter;
  if (modelo.includes('TROOPER')) return FOTOS_VEHICULOS.trooper;
  return null;
}

function obtenerGaleriaVehiculo(nombre: string): ImageSourcePropType[] {
  const modelo = normalizarNombreModelo(nombre);
  if (modelo.includes('EQUTE') || modelo.includes('DRIFT')) return GALERIAS_VEHICULOS.equte;
  if (modelo.includes('NEXUS') || modelo.includes('APEX')) return GALERIAS_VEHICULOS.nexus;
  if (modelo.includes('E4') || modelo.includes('MONTA') || modelo.includes('NOVA')) {
    return GALERIAS_VEHICULOS.e4;
  }
  if (modelo.includes('STREET HUNTER PRO')) return GALERIAS_VEHICULOS.streetHunterPro;
  if (modelo.includes('STREET HUNTER')) return GALERIAS_VEHICULOS.streetHunter;
  if (modelo.includes('TROOPER')) return GALERIAS_VEHICULOS.trooper;
  return [];
}

function mapearVehiculo(v: Vehiculo, colorPorId: Map<number, CarColor>): CarModel {
  return {
    id: String(v.id_vehiculo),
    name: v.Nombre_Modelo,
    subtitle: v.Tipo,
    price: formatearPrecio(v.Precio_USD),
    range: v.Autonomia,
    battery: v.Capacidad_Bateria,
    topSpeed: v.Velocidad_Maxima,
    charge: v.Carga_Rapida,
    seats: v.Nro_Asientos,
    drive: v.Traccion,
    photoUrl: obtenerFotoVehiculo(v.Nombre_Modelo),
    photoGallery: obtenerGaleriaVehiculo(v.Nombre_Modelo),
    colors: vehiculoColors(v, colorPorId),
  };
}

// sombras y colores con opacidad calculados en JS
const shadowListCard = {
  shadowColor: '#0d1b3e',
  shadowOpacity: 0.06,
  shadowRadius: 10,
  elevation: 2,
};
const shadowCardSoft = {
  shadowColor: '#0d1b3e',
  shadowOpacity: 0.05,
  shadowRadius: 8,
  elevation: 2,
};
const shadowSwatch = { shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 };
const LIGHT_HEX = ['#f5f5f5', '#f0f0f0', '#e8edf2', '#f0ead0', '#dce8f0'];

const VehiculosScreen = () => {
  const navigation = useNavigation<BottomTabNavigationProp<InvitadoTabParamList>>();
  const [selectedModel, setSelectedModel] = useState<CarModel | null>(null);
  const [selectedColors, setSelectedColors] = useState<Record<string, number>>({});
  const [imageIndex, setImageIndex] = useState(0);
  const [autoPlayPausado, setAutoPlayPausado] = useState(false);
  const [specIndex, setSpecIndex] = useState(0);
  const [modelos, setModelos] = useState<CarModel[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const specRef = useRef<FlatList>(null);
  const carouselRef = useRef<ScrollView>(null);
  const reanudarAutoPlayRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        const [vehiculos, colores] = await Promise.all([
          VehiculosService.obtenerVehiculos(),
          ColoresService.obtenerColores(),
        ]);
        if (!activo) return;
        const colorPorId = new Map<number, CarColor>();
        colores.forEach((c: Color) => {
          colorPorId.set(c.id_color, {
            id_color: c.id_color,
            name: c.Color,
            hex: HEX_POR_NOMBRE[c.Color] || '#94a3b8',
          });
        });
        setModelos(vehiculos.map((v) => mapearVehiculo(v, colorPorId)));
        setCargando(false);
      } catch {
        if (!activo) return;
        setError('No se pudieron cargar los vehículos');
        setCargando(false);
      }
    }
    cargar();
    return () => {
      activo = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedModel || selectedModel.photoGallery.length < 2 || autoPlayPausado) return;

    const intervalo = setInterval(() => {
      setImageIndex((indiceActual) => {
        const siguiente = (indiceActual + 1) % selectedModel.photoGallery.length;
        carouselRef.current?.scrollTo({
          x: siguiente * DETAIL_CAROUSEL_WIDTH,
          animated: true,
        });
        return siguiente;
      });
    }, 4000);

    return () => clearInterval(intervalo);
  }, [autoPlayPausado, selectedModel]);

  useEffect(() => {
    return () => {
      if (reanudarAutoPlayRef.current) clearTimeout(reanudarAutoPlayRef.current);
    };
  }, []);

  const pausarAutoPlay = () => {
    setAutoPlayPausado(true);
    if (reanudarAutoPlayRef.current) clearTimeout(reanudarAutoPlayRef.current);
    reanudarAutoPlayRef.current = setTimeout(() => {
      setAutoPlayPausado(false);
    }, 8000);
  };

  const cambiarImagen = (direccion: number) => {
    if (!selectedModel || selectedModel.photoGallery.length < 2) return;
    pausarAutoPlay();
    setImageIndex((indiceActual) => {
      const total = selectedModel.photoGallery.length;
      const siguiente = (indiceActual + direccion + total) % total;
      carouselRef.current?.scrollTo({
        x: siguiente * DETAIL_CAROUSEL_WIDTH,
        animated: true,
      });
      return siguiente;
    });
  };

  // ── VISTA DETALLE ────────────────────────────────────────────────
  if (selectedModel) {
    const model = selectedModel;
    const colorIdx = selectedColors[model.id] ?? 0;
    const activeColor = model.colors[colorIdx] ?? model.colors[0];

    const specs = [
      { icon: 'lightning-bolt', label: 'Autonomía', value: model.range, color: '#000000' },
      { icon: 'battery-charging', label: 'Batería', value: model.battery, color: BLUE },
      { icon: 'gauge', label: 'Vel. máx.', value: model.topSpeed, color: '#f39c12' },
      { icon: 'ev-plug-type2', label: 'Carga', value: model.charge, color: GREEN },
      { icon: 'account-group', label: 'Asientos', value: `${model.seats} pas.`, color: BLUE },
      { icon: 'car-traction-control', label: 'Tracción', value: model.drive, color: '#9b59b6' },
    ];

    return (
      <View style={styles.root}>
        <StatusBar barStyle="light-content" backgroundColor={BG_DARK} />
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120 }}>
          {/* Header — oscuro */}
          <View style={styles.detailHeader}>
            <BotonAnimado style={styles.backButton} onPress={() => setSelectedModel(null)}>
              <MaterialCommunityIcons name="arrow-left" size={20} color={WHITE} />
              <Text style={styles.backButtonText}>Atrás</Text>
            </BotonAnimado>
            <View style={styles.headerTitleWrap}>
              <Text style={styles.headerTitle}>{model.name}</Text>
              <Text style={styles.headerSubtitle}>{model.subtitle}</Text>
            </View>
            <View style={styles.headerSpacer} />
          </View>

          {/* Imagen */}
          <View
            style={[styles.imageWrap, { backgroundColor: `${activeColor?.hex ?? '#94a3b8'}22` }]}>
            {model.photoGallery.length > 0 ? (
              <>
                <ScrollView
                  ref={carouselRef}
                  horizontal
                  pagingEnabled
                  showsHorizontalScrollIndicator={false}
                  style={styles.imageCarousel}
                  onScrollBeginDrag={pausarAutoPlay}
                  onMomentumScrollEnd={(event) => {
                    setImageIndex(
                      Math.round(event.nativeEvent.contentOffset.x / DETAIL_CAROUSEL_WIDTH)
                    );
                  }}>
                  {model.photoGallery.map((source, index) => (
                    <View key={index} style={{ width: DETAIL_CAROUSEL_WIDTH }}>
                      <Image source={source} style={styles.detailImage} resizeMode="contain" />
                    </View>
                  ))}
                </ScrollView>
                <BotonAnimado
                  style={[styles.carouselButton, styles.carouselButtonLeft]}
                  onPress={() => cambiarImagen(-1)}
                  accessibilityLabel="Imagen anterior">
                  <MaterialCommunityIcons name="chevron-left" size={24} color={WHITE} />
                </BotonAnimado>
                <BotonAnimado
                  style={[styles.carouselButton, styles.carouselButtonRight]}
                  onPress={() => cambiarImagen(1)}
                  accessibilityLabel="Imagen siguiente">
                  <MaterialCommunityIcons name="chevron-right" size={24} color={WHITE} />
                </BotonAnimado>
                <View style={styles.imageDotsRow}>
                  {model.photoGallery.map((_, index) => (
                    <View
                      key={index}
                      style={[styles.imageDot, index === imageIndex && styles.imageDotActive]}
                    />
                  ))}
                </View>
              </>
            ) : (
              <View style={styles.detailPhotoPlaceholder}>
                <MaterialCommunityIcons name="image-outline" size={48} color={TEXT_SOFT} />
                <Text style={styles.detailPhotoLabel}>Foto del modelo</Text>
              </View>
            )}
          </View>

          {/* Colores — tarjeta blanca */}
          <View style={[styles.colorsCard, shadowCardSoft]}>
            <Text style={styles.cardTitle}>Colores disponibles</Text>
            <View style={styles.activeColorRow}>
              <MaterialCommunityIcons name="palette" size={13} color={GREEN} />
              <Text style={styles.activeColorText}>
                {activeColor?.name ?? 'Sin colores disponibles'}
              </Text>
            </View>
            <View style={styles.swatchRow}>
              {model.colors.map((c, i) => (
                <BotonAnimado
                  key={i}
                  style={[
                    styles.swatch,
                    shadowSwatch,
                    { backgroundColor: c.hex },
                    i === colorIdx ? styles.swatchActive : styles.swatchInactive,
                  ]}
                  onPress={() => setSelectedColors((prev) => ({ ...prev, [model.id]: i }))}>
                  {i === colorIdx && (
                    <MaterialCommunityIcons
                      name="check"
                      size={14}
                      color={LIGHT_HEX.includes(c.hex) ? '#333' : WHITE}
                    />
                  )}
                </BotonAnimado>
              ))}
            </View>
            <View style={styles.colorNamesRow}>
              {model.colors.map((c, i) => (
                <Text
                  key={i}
                  style={[
                    styles.colorNameText,
                    i === colorIdx ? styles.colorNameActive : styles.colorNameInactive,
                  ]}>
                  {c.name}
                </Text>
              ))}
            </View>
          </View>

          {/* Ficha técnica — tarjetas blancas */}
          <View style={styles.specsSection}>
            <Text style={styles.specsTitle}>Ficha Técnica</Text>
            <FlatList
              ref={specRef}
              data={specs}
              keyExtractor={(_, i) => String(i)}
              horizontal
              showsHorizontalScrollIndicator={false}
              snapToInterval={SPEC_CARD_WIDTH + 12}
              snapToAlignment="start"
              decelerationRate="fast"
              contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
              onMomentumScrollEnd={(e: NativeSyntheticEvent<NativeScrollEvent>) => {
                const i = Math.round(e.nativeEvent.contentOffset.x / (SPEC_CARD_WIDTH + 12));
                setSpecIndex(i);
              }}
              renderItem={({ item }) => (
                <View
                  style={[
                    styles.specCard,
                    shadowCardSoft,
                    { width: SPEC_CARD_WIDTH, borderColor: `${item.color}33` },
                  ]}>
                  <View style={[styles.specIconWrap, { backgroundColor: `${item.color}15` }]}>
                    <MaterialCommunityIcons name={item.icon as any} size={28} color={item.color} />
                  </View>
                  <Text style={styles.specLabel}>{item.label}</Text>
                  <Text style={[styles.specValue, { color: item.color }]}>{item.value}</Text>
                </View>
              )}
            />
            <View style={styles.specDotsRow}>
              {specs.map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.specDot,
                    i === specIndex ? styles.specDotActive : styles.specDotInactive,
                  ]}
                />
              ))}
            </View>
          </View>

          {/* Precio — tarjeta blanca */}
          <View style={[styles.priceCard, shadowCardSoft]}>
            <View>
              <Text style={styles.priceLabel}>Precio</Text>
              <View style={styles.priceRow}>
                <Text style={styles.priceValue}>{model.price}</Text>
              </View>
            </View>
            <View
              style={[
                styles.driveBadge,
                { backgroundColor: `${GREEN}15`, borderColor: `${GREEN}44` },
              ]}>
              <MaterialCommunityIcons name="car-traction-control" size={14} color={GREEN} />
              <Text style={styles.driveBadgeText}>{model.drive}</Text>
            </View>
          </View>

          {/* CTA */}
          <BotonAnimado
            style={styles.ctaButton}
            activeOpacity={0.85}
            onPress={() =>
              navigation.navigate('Reservas', {
                modelo: model.name,
                colorId: activeColor?.id_color,
              })
            }>
            <MaterialCommunityIcons name="calendar-check" size={18} color={WHITE} />
            <Text style={styles.ctaButtonText}>RESERVAR ESTE MODELO</Text>
          </BotonAnimado>
        </ScrollView>
      </View>
    );
  }

  // ── LISTA DE MODELOS ─────────────────────────────────────────────
  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={BG_DARK} />

      {/* Header — oscuro */}
      <View style={styles.listHeader}>
        <LoginButton onPress={() => {}} />
      </View>

      {cargando ? (
        <View style={styles.centerState}>
          <ActivityIndicator color={GREEN} size="large" />
        </View>
      ) : error ? (
        <View style={styles.centerState}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: 12, paddingBottom: 120 }}>
          {modelos.map((model, index) => {
            const colorIdx = selectedColors[model.id] ?? 0;
            const activeColor = model.colors[colorIdx] ?? model.colors[0];
            return (
              <BotonAnimado
                key={model.id}
                style={[styles.modelCard, shadowListCard]}
                onPress={() => {
                  setImageIndex(0);
                  setAutoPlayPausado(false);
                  setSelectedModel(model);
                }}
                activeOpacity={0.85}>
                <Text style={styles.modelIndex}>{index + 1}.</Text>

                <View style={styles.modelRight}>
                  {model.photoUrl ? (
                    <Image source={model.photoUrl} style={styles.modelImage} resizeMode="contain" />
                  ) : (
                    <View style={styles.modelPhotoBox}>
                      <MaterialCommunityIcons name="image-outline" size={22} color={TEXT_SOFT} />
                      <Text style={styles.modelPhotoLabel}>Foto</Text>
                    </View>
                  )}
                  <View
                    style={[
                      styles.modelPriceBadge,
                      { backgroundColor: `${GREEN}15`, borderColor: `${GREEN}44` },
                    ]}>
                    <Text style={styles.modelPriceText}>{model.price}</Text>
                  </View>
                  <MaterialCommunityIcons
                    name="chevron-right"
                    size={18}
                    color={TEXT_SOFT}
                    style={{ alignSelf: 'flex-end', marginTop: 4 }}
                  />
                </View>

                <View style={styles.modelDivider} />

                <View style={styles.modelInfo}>
                  <View style={styles.modelNameRow}>
                    <Text style={styles.modelName}>{model.name}</Text>
                  </View>
                  <Text style={styles.modelSubtitle}>{model.subtitle}</Text>

                  <View style={styles.modelSpecRow}>
                    <MaterialCommunityIcons name="lightning-bolt" size={11} color="#000000" />
                    <Text style={styles.modelSpecText}>{model.range}</Text>
                  </View>
                  <View style={styles.modelSpecRow}>
                    <MaterialCommunityIcons name="ev-plug-type2" size={11} color={BLUE} />
                    <Text style={styles.modelSpecText}>{model.charge}</Text>
                  </View>

                  <View style={styles.modelColorsRow}>
                    {model.colors.map((c, i) => (
                      <BotonAnimado
                        key={i}
                        style={[
                          styles.miniSwatch,
                          { backgroundColor: c.hex },
                          i === colorIdx ? styles.miniSwatchActive : styles.miniSwatchInactive,
                        ]}
                        onPress={(e) => {
                          e.stopPropagation?.();
                          setSelectedColors((prev) => ({ ...prev, [model.id]: i }));
                        }}
                      />
                    ))}
                  </View>
                  <Text style={styles.modelColorName}>
                    {activeColor?.name ?? 'Sin colores disponibles'}
                  </Text>
                </View>
              </BotonAnimado>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
};

export default VehiculosScreen;
