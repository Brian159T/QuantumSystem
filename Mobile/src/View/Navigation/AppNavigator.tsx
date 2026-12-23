import React from 'react';
import { View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import Chatbot from '../components/Chatbot';
import LogoutButton from '../components/LogoutButton';

import InicioScreen from '../Screens/Usuario_posible_comprador/InicioScreen';
import VehiculosScreen from '../Screens/Usuario_posible_comprador/VehiculosScreen';
import ReservasScreen from '../Screens/Usuario_posible_comprador/ReservasScreen';
import EstacionesScreen_usuario_vehiculo from '../Screens/Usuario_Vehiculo_electrico/EstacionesScreen_usuario_vehiculo';
import InicioScreen_usuario_vehiculo from '../Screens/Usuario_Vehiculo_electrico/InicioScreen_usuario_vehiculo';
import TalleresScreen_usuario_vehiculo from '../Screens/Usuario_Vehiculo_electrico/TalleresScreen_usuario_vehiculo';
import RepuestosScreen from '../Screens/Usuario_Vehiculo_electrico/RepuestosScreen';
import AsistenciaVialScreen from '../Screens/Usuario_Vehiculo_electrico/AsistenciaVialScreen';
import GestionCatalogoScreen from '../Screens/Gestion/GestionCatalogoScreen';
import Interfaz_Administrador from '../Screens/Usuario_Administrador/Interfaz_Administrador_Inicio';
import Interfaz_Administrador_Usuarios from '../Screens/Usuario_Administrador/Interfaz_Administrador_usuarios';
import ReportesAdministradorScreen from '../Screens/Usuario_Administrador/ReportesAdministradorScreen';
import ProyeccionAdministradorScreen from '../Screens/Usuario_Administrador/ProyeccionAdministradorScreen';

import { AuthProvider, useAuth } from '../../ViewModel/AuthViewModel';
import { MOBILE_THEME } from '../../styles/mobileTheme';

const Tab = createBottomTabNavigator();

function Tabs() {
  const insets = useSafeAreaInsets();
  const { esInvitado, esCliente, esComerciante, esAuxiliarVial, esAdministrador } = useAuth();
  const tieneCatalogoCliente = esCliente || esComerciante || esAuxiliarVial;

  return (
    <View style={{ flex: 1 }}>
      {!esInvitado && (
        <View style={{ position: 'absolute', top: insets.top + 8, right: 14, zIndex: 50 }}>
          <LogoutButton />
        </View>
      )}
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: esInvitado ? '#ffffff' : MOBILE_THEME.primary,
          tabBarInactiveTintColor: esInvitado ? '#ffffff' : MOBILE_THEME.muted,
          tabBarStyle: {
            position: 'absolute',
            bottom: insets.bottom + 10,
            left: 15,
            right: 15,
            backgroundColor: esInvitado ? '#000000' : MOBILE_THEME.surface,
            borderColor: esInvitado ? '#000000' : MOBILE_THEME.border,
            borderWidth: esInvitado ? 0 : 1,
            borderRadius: 20,
            height: 75,
            borderTopWidth: 0,
            elevation: 12,
            zIndex: 2,
            paddingBottom: 10,
            paddingTop: 8,
          },
          tabBarLabelStyle: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
          tabBarItemStyle: { paddingVertical: 5 },
          tabBarIconStyle: { marginBottom: 2 },
        }}>
        {/* ── Por defecto / sin login (posible comprador) ── */}
        {esInvitado && (
          <>
            <Tab.Screen
              name="Inicio"
              component={InicioScreen}
              options={{
                tabBarIcon: ({ color, size }) => (
                  <MaterialCommunityIcons name="home" size={size + 2} color={color} />
                ),
              }}
            />
            <Tab.Screen
              name="Vehiculos"
              component={VehiculosScreen}
              options={{
                tabBarIcon: ({ color, size }) => (
                  <MaterialCommunityIcons name="car" size={size + 2} color={color} />
                ),
              }}
            />
            <Tab.Screen
              name="Reservas"
              component={ReservasScreen}
              options={{
                tabBarIcon: ({ color, size }) => (
                  <MaterialCommunityIcons name="calendar-check" size={size + 2} color={color} />
                ),
              }}
            />
          </>
        )}

        {/* ── Rol: Cliente ── */}
        {tieneCatalogoCliente && (
          <>
            <Tab.Screen
              name="Inicio Usuario"
              component={InicioScreen_usuario_vehiculo}
              options={{
                tabBarIcon: ({ color, size }) => (
                  <MaterialCommunityIcons name="home" size={size + 2} color={color} />
                ),
              }}
            />
            <Tab.Screen
              name="Estaciones de Carga"
              component={EstacionesScreen_usuario_vehiculo}
              options={{
                tabBarIcon: ({ color, size }) => (
                  <MaterialCommunityIcons name="ev-station" size={size + 2} color={color} />
                ),
              }}
            />
            <Tab.Screen
              name="Talleres Autorizados"
              component={TalleresScreen_usuario_vehiculo}
              options={{
                tabBarIcon: ({ color, size }) => (
                  <MaterialCommunityIcons name="wrench" size={size + 2} color={color} />
                ),
              }}
            />
            {/* NOTA: no especificaste en qué rol va "Emergencias", la dejo aquí por suposición */}
            <Tab.Screen
              name="Repuestos"
              component={RepuestosScreen}
              options={{
                tabBarIcon: ({ color, size }) => (
                  <MaterialCommunityIcons
                    name="package-variant-closed"
                    size={size + 2}
                    color={color}
                  />
                ),
              }}
            />
            <Tab.Screen
              name="Asistencia Vial"
              component={AsistenciaVialScreen}
              options={{
                tabBarIcon: ({ color, size }) => (
                  <MaterialCommunityIcons name="lifebuoy" size={size + 2} color={color} />
                ),
              }}
            />
            {esComerciante && (
              <Tab.Screen
                name="Gestión Repuestos"
                component={GestionCatalogoScreen}
                options={{
                  tabBarIcon: ({ color, size }) => (
                    <MaterialCommunityIcons name="package-variant" size={size + 2} color={color} />
                  ),
                }}
              />
            )}
            {esAuxiliarVial && (
              <Tab.Screen
                name="Gestión Asistencia"
                component={() => <GestionCatalogoScreen asistencia />}
                options={{
                  tabBarIcon: ({ color, size }) => (
                    <MaterialCommunityIcons name="shield-car" size={size + 2} color={color} />
                  ),
                }}
              />
            )}
          </>
        )}

        {/* ── Rol: Administrador ── */}
        {esAdministrador && (
          <>
            <Tab.Screen
              name="Inicio Administrador"
              component={Interfaz_Administrador}
              options={{
                tabBarIcon: ({ color, size }) => (
                  <MaterialCommunityIcons
                    name="view-dashboard-outline"
                    size={size + 2}
                    color={color}
                  />
                ),
              }}
            />
            <Tab.Screen
              name="Proyección"
              component={ProyeccionAdministradorScreen}
              options={{
                tabBarIcon: ({ color, size }) => (
                  <MaterialCommunityIcons
                    name="chart-timeline-variant"
                    size={size + 2}
                    color={color}
                  />
                ),
              }}
            />
            <Tab.Screen
              name="Usuarios"
              component={Interfaz_Administrador_Usuarios}
              options={{
                tabBarIcon: ({ color, size }) => (
                  <MaterialCommunityIcons
                    name="account-multiple-outline"
                    size={size + 2}
                    color={color}
                  />
                ),
              }}
            />
            <Tab.Screen
              name="Graficos"
              component={ReportesAdministradorScreen}
              options={{
                tabBarIcon: ({ color, size }) => (
                  <MaterialCommunityIcons name="chart-box-outline" size={size + 2} color={color} />
                ),
              }}
            />
          </>
        )}
      </Tab.Navigator>
      <Chatbot bottomOffset={insets.bottom + 96} />
    </View>
  );
}

export default function AppNavigator() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <NavigationContainer>
          <Tabs />
          <StatusBar style="light" />
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
