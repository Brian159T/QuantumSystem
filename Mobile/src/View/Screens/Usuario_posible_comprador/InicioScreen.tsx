import BotonAnimado from '../../components/BotonAnimado';
import { ScrollView, Text, View, Image, StatusBar } from 'react-native';
import React from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import LoginButton from '../../components/LoginButton';
import {
  styles,
  SCREEN_WIDTH,
  CARD_SIDE_PADDING,
  GREEN,
  BLUE,
  BG,
  WHITE,
  PLACEHOLDER_HERO,
} from '../../../styles/InicioScreen.styles';

type InvitadoTabParamList = {
  Inicio: undefined;
  Vehiculos: undefined;
  Reservas: { modelo: string };
};

const CAR_MODELS = [
  {
    id: '1',
    name: 'Voltus Neo',
    type: 'Compact',
    price: '$34,900',
    range: '420 km',
    charge: '6 meses gratis',
    badge: '#1 Más vendido',
    badgeGreen: true,
    image: 'https://placehold.co/400x220/0f2a1e/2fb676?text=Neo',
  },
  {
    id: '2',
    name: 'Voltus Terra',
    type: 'SUV',
    price: '$47,500',
    range: '510 km',
    charge: 'AWD incluido',
    badge: '#2 Popular',
    badgeGreen: false,
    image: 'https://placehold.co/400x220/0f1f3d/4D9FFF?text=Terra',
  },
  {
    id: '3',
    name: 'Voltus Arc',
    type: 'Sedán',
    price: '$39,200',
    range: '480 km',
    charge: 'Sunroof incluido',
    badge: 'Nuevo 2024',
    badgeGreen: true,
    image: 'https://placehold.co/400x220/1a1a2e/2fb676?text=Arc',
  },
  {
    id: '4',
    name: 'Voltus Crest',
    type: 'Pickup',
    price: '$58,000',
    range: '390 km',
    charge: 'Carga rápida DC',
    badge: 'Edición limitada',
    badgeGreen: false,
    image: 'https://placehold.co/400x220/1a0f2e/9b59b6?text=Crest',
  },
  {
    id: '5',
    name: 'Voltus Zen',
    type: 'Hatchback',
    price: '$28,400',
    range: '360 km',
    charge: 'Seguro 1 año',
    badge: 'Más accesible',
    badgeGreen: true,
    image: 'https://placehold.co/400x220/0f2a2a/2fb676?text=Zen',
  },
  {
    id: '6',
    name: 'Voltus Apex',
    type: 'Coupé',
    price: '$64,900',
    range: '550 km',
    charge: '0-100 en 3.2s',
    badge: 'Performance',
    badgeGreen: false,
    image: 'https://placehold.co/400x220/2a0f0f/e74c3c?text=Apex',
  },
  {
    id: '7',
    name: 'Voltus Drift',
    type: 'Sport',
    price: '$72,000',
    range: '500 km',
    charge: 'Modo pista',
    badge: 'Top velocidad',
    badgeGreen: false,
    image: 'https://placehold.co/400x220/1a1000/f39c12?text=Drift',
  },
  {
    id: '8',
    name: 'Voltus Nova',
    type: 'Crossover',
    price: '$43,500',
    range: '465 km',
    charge: 'Techo solar',
    badge: 'Familia ideal',
    badgeGreen: true,
    image: 'https://placehold.co/400x220/0f1a2a/2fb676?text=Nova',
  },
  {
    id: '9',
    name: 'Voltus Orion',
    type: 'SUV Grande',
    price: '$55,800',
    range: '430 km',
    charge: '7 pasajeros',
    badge: 'Más espacioso',
    badgeGreen: true,
    image: 'https://placehold.co/400x220/0a1628/4D9FFF?text=Orion',
  },
  {
    id: '10',
    name: 'Voltus Lux',
    type: 'Luxury',
    price: '$89,000',
    range: '580 km',
    charge: 'Premium total',
    badge: 'Exclusivo',
    badgeGreen: false,
    image: 'https://placehold.co/400x220/1a1500/f1c40f?text=Lux',
  },
  {
    id: '11',
    name: 'Voltus Scout',
    type: 'Off-road',
    price: '$51,200',
    range: '410 km',
    charge: '4x4 eléctrico',
    badge: 'Aventura',
    badgeGreen: true,
    image: 'https://placehold.co/400x220/0f2010/2fb676?text=Scout',
  },
  {
    id: '12',
    name: 'Voltus Mini',
    type: 'City Car',
    price: '$22,900',
    range: '300 km',
    charge: 'Ideal ciudad',
    badge: 'Más económico',
    badgeGreen: true,
    image: 'https://placehold.co/400x220/101a0f/2fb676?text=Mini',
  },
];

const FEATURED_CAR_MODELS = CAR_MODELS.filter((item) => ['6', '7', '8'].includes(item.id)).map(
  (item) => ({
    ...item,
    type: 'Auto',
    range: item.id === '7' ? '300 km' : item.id === '6' ? '205 km' : '100 km',
    description:
      item.id === '7'
        ? 'Volante envolvente y mandos al alcance para una conducción cómoda en cada trayecto.'
        : item.id === '6'
          ? 'Pantalla de última generación con información, navegación y entretenimiento en alta definición.'
          : 'Botones y materiales cuidados al detalle para que el confort te acompañe dentro del vehículo.',
    image:
      item.id === '7'
        ? require('../../../../assets/Equte/Equte pantalla.png')
        : item.id === '6'
          ? require('../../../../assets/Nexus/Pantalla nexus plus.png')
          : require('../../../../assets/E4/E4 Montanero botones.png'),
    displayName:
      item.id === '8' ? 'E4 MONTA\u00d1ERO' : item.id === '7' ? 'KAIYI EQUTE' : 'NEXUS PLUS',
  })
);

// sombras reutilizadas
const shadowSm = {
  shadowColor: '#0d1b3e',
  shadowOpacity: 0.06,
  shadowRadius: 8,
  elevation: 2,
};
const shadowMd = {
  shadowColor: '#0d1b3e',
  shadowOpacity: 0.08,
  shadowRadius: 12,
  elevation: 3,
};
const shadowDark = {
  shadowColor: '#000',
  shadowOpacity: 0.18,
  shadowRadius: 16,
  elevation: 6,
};
const InicioScreen = () => {
  const navigation = useNavigation<BottomTabNavigationProp<InvitadoTabParamList>>();

  const renderCarCard = (item: (typeof FEATURED_CAR_MODELS)[number]) => (
    <View
      key={item.id}
      style={[styles.card, { width: SCREEN_WIDTH - CARD_SIDE_PADDING * 2 }, shadowMd]}>
      <View style={styles.cardImageWrap}>
        <Image
          source={typeof item.image === 'number' ? item.image : { uri: item.image }}
          style={styles.cardImage}
          resizeMode="contain"
        />
      </View>
      <View style={styles.cardDivider}>
        <View style={styles.cardDividerAccent} />
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.cardName}>{item.displayName}</Text>
        <Text style={styles.cardType}>{item.type}</Text>

        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <MaterialCommunityIcons name="lightning-bolt" size={13} color={GREEN} />
            <Text style={styles.infoText}>{item.range}</Text>
          </View>
          <Text style={styles.infoText}>{'Autonomía'}</Text>
        </View>
        <Text style={styles.cardDescription}>{item.description}</Text>

        <View style={styles.cardFooter}>
          <BotonAnimado
            style={styles.verButton}
            onPress={() => navigation.navigate('Reservas', { modelo: item.displayName })}>
            <Text style={styles.verButtonText}>{'Ver'}</Text>
            <MaterialCommunityIcons name="arrow-right" size={12} color={WHITE} />
          </BotonAnimado>
        </View>
      </View>
    </View>
  );

  return (
    // ✅ root es un View normal (no SafeAreaView) para poder poner el header fijo
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={BG} />

      {/* ── HEADER FIJO — fuera del ScrollView ── */}
      <View style={styles.header}>
        <LoginButton onPress={() => {}} />
      </View>

      {/* ── SCROLL — todo el contenido aquí dentro ── */}
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}>
        {/* ── HERO BANNER ── */}
        <View style={[styles.hero, shadowDark]}>
          <Image source={{ uri: PLACEHOLDER_HERO }} style={styles.heroImage} resizeMode="cover" />
          <View style={styles.heroOverlay}>
            <View
              style={[
                styles.offerBadge,
                { backgroundColor: `${GREEN}33`, borderColor: `${GREEN}66` },
              ]}>
              <MaterialCommunityIcons name="fire" size={12} color={GREEN} />
              <Text style={styles.offerBadgeText}>{' Oferta del mes'}</Text>
            </View>
            <View style={styles.heroBottom}>
              <Text style={styles.heroTitle}>
                {'Hasta 20% OFF\n'}
                <Text style={styles.heroTitleAccent}>{'Neo 2024'}</Text>
              </Text>
              <BotonAnimado style={styles.heroButton}>
                <Text style={styles.heroButtonText}>{'Ver Modelos'}</Text>
                <MaterialCommunityIcons name="arrow-right" size={12} color={WHITE} />
              </BotonAnimado>
            </View>
          </View>
        </View>

        {/* ── STATS RÁPIDOS ── */}
        <View style={styles.statsRow}>
          {[
            { icon: 'lightning-bolt', value: '420km', label: 'Autonomía', color: GREEN },
            { icon: 'ev-station', value: '45min', label: 'Carga rápida', color: BLUE },
            { icon: 'shield-check', value: '5★', label: 'Seguridad', color: '#a78bfa' },
          ].map((s, i) => (
            <View key={i} style={[styles.statCard, shadowSm]}>
              <View style={[styles.statIconWrap, { backgroundColor: `${s.color}18` }]}>
                <MaterialCommunityIcons name={s.icon as any} size={18} color={s.color} />
              </View>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* ── MODELOS DESTACADOS ── */}
        <View style={styles.modelsSection}>
          <View style={[styles.modelsHeader, { paddingHorizontal: CARD_SIDE_PADDING }]}>
            <Text style={styles.sectionTitle}>{'Modelos Destacados'}</Text>
            <BotonAnimado style={styles.verTodosButton}>
              <Text style={styles.verTodosText}>{'Ver todos'}</Text>
              <MaterialCommunityIcons name="chevron-right" size={16} color={GREEN} />
            </BotonAnimado>
          </View>

          <View style={{ gap: 16, paddingHorizontal: CARD_SIDE_PADDING }}>
            {FEATURED_CAR_MODELS.map(renderCarCard)}
          </View>
        </View>

        {/* ── PLANES DE PAGO ── */}
        <View style={styles.plansSection}>
          <Text style={styles.sectionTitle}>{'Planes de Pago Flexibles'}</Text>

          <View style={styles.plansRow}>
            {/* Crédito */}
            <View style={[styles.planCardBlue, shadowSm]}>
              <View style={styles.planIconBlue}>
                <MaterialCommunityIcons name="bank-outline" size={22} color={WHITE} />
              </View>
              <Text style={styles.planLabel}>{'Crédito Automotriz'}</Text>
              <Text style={styles.planPrice}>
                {'Desde\n'}
                <Text style={{ color: BLUE }}>{'$499'}</Text>
                <Text style={styles.planPriceUnit}>{' USD/mes*'}</Text>
              </Text>
              <View style={styles.planFeatures}>
                <View style={styles.featureRow}>
                  <MaterialCommunityIcons name="check-circle" size={12} color={BLUE} />
                  <Text style={styles.featureText}>{'Plazos hasta 72 meses'}</Text>
                </View>
                <View style={styles.featureRow}>
                  <MaterialCommunityIcons name="check-circle" size={12} color={BLUE} />
                  <Text style={styles.featureText}>{'Tasa preferencial'}</Text>
                </View>
              </View>
              <BotonAnimado style={styles.creditButton}>
                <Text style={styles.creditButtonText}>{'Cotizar Ahora'}</Text>
              </BotonAnimado>
            </View>

            {/* Leasing */}
            <View style={[styles.planCardGreen, shadowSm]}>
              <View style={styles.planIconGreen}>
                <MaterialCommunityIcons name="car-key" size={22} color={WHITE} />
              </View>
              <Text style={styles.planLabel}>{'Arrendamiento'}</Text>
              <Text style={styles.planPrice}>
                {'Desde\n'}
                <Text style={{ color: '#000000' }}>{'$399'}</Text>
                <Text style={styles.planPriceUnit}>{' USD/mes*'}</Text>
              </Text>
              <View style={styles.planFeatures}>
                <View style={styles.featureRow}>
                  <MaterialCommunityIcons
                    name="check"
                    size={12}
                    color={WHITE}
                    style={styles.leasingFeatureIcon}
                  />
                  <Text style={styles.featureText}>{'Actualiza cada 3 años'}</Text>
                </View>
                <View style={styles.featureRow}>
                  <MaterialCommunityIcons
                    name="check"
                    size={12}
                    color={WHITE}
                    style={styles.leasingFeatureIcon}
                  />
                  <Text style={styles.featureText}>{'Mantenimiento incluido'}</Text>
                </View>
              </View>
              <BotonAnimado style={styles.leasingButton}>
                <Text style={styles.leasingButtonText}>{'Más Información'}</Text>
              </BotonAnimado>
            </View>
          </View>
        </View>

        {/* ── BANNER: TEST DRIVE ── */}
      </ScrollView>
    </View>
  );
};

export default InicioScreen;
