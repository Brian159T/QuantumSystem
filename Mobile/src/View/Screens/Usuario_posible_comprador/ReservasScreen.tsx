import BotonAnimado from '../../components/BotonAnimado';
import React, { Component, createRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Modal,
  SafeAreaView,
  StatusBar,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import LoginButton from '../../components/LoginButton';
import ReservaQr from '../../components/ReservaQr';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import ViewShot, { captureRef } from 'react-native-view-shot';
import ColoresService from '../../../Model/ColoresService';
import ReservasService, { ReservaCreada } from '../../../Model/ReservasService';
import VehiculosService from '../../../Model/VehiculosService';
import { styles, COLORS } from '../../../styles/ReservasScreen.styles';

const { width } = Dimensions.get('window');

interface Modelo {
  id: string;
  nombre: string;
  precio: string;
  colores: ColorDisponible[];
}

interface ReservasProps {
  route?: {
    params?: {
      modelo?: string;
      colorId?: number;
    };
  };
}

function normalizarModelo(nombre: string): string {
  return nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toUpperCase();
}

interface ColorDisponible {
  id_color: number;
  Color: string;
  hex: string;
}

function formatearPrecio(precio: number | null | undefined): string {
  const valor = Number(precio);
  return Number.isNaN(valor) ? '—' : `$${valor.toLocaleString('en-US')}`;
}

const HEX_POR_NOMBRE: Record<string, string> = {
  Blanco: '#f0f4ff',
  Negro: '#0a1628',
  Gris: '#9ca3af',
  Rojo: '#dc2626',
  Azul: '#1e4fd8',
  Verde: '#2fb676',
  Amarillo: '#facc15',
};

const COLOR_ITEM_WIDTH = (width - 80) / 5;

// sombras reutilizadas
const shadowForm = {
  shadowColor: COLORS.navy,
  shadowOpacity: 0.08,
  shadowRadius: 20,
  elevation: 4,
};
const shadowColorDot = {
  shadowColor: '#000',
  shadowOpacity: 0.15,
  shadowRadius: 6,
  elevation: 3,
};

interface FormData {
  nombres: string;
  apellidos: string;
  cedula: string;
  modelo: Modelo | null;
  color: ColorDisponible | null;
}

interface ErroresForm {
  nombres?: string;
  apellidos?: string;
  cedula?: string;
  modelo?: string;
  color?: string;
}

function validarCampos(form: FormData): ErroresForm {
  const errores: ErroresForm = {};

  if (!form.nombres.trim()) {
    errores.nombres = 'Los nombres son obligatorios';
  } else if (form.nombres.trim().length < 2) {
    errores.nombres = 'Mínimo 2 caracteres';
  }

  if (!form.apellidos.trim()) {
    errores.apellidos = 'Los apellidos son obligatorios';
  } else if (form.apellidos.trim().length < 2) {
    errores.apellidos = 'Mínimo 2 caracteres';
  }

  if (!form.cedula.trim()) {
    errores.cedula = 'La cédula de identidad es obligatoria';
  } else if (!/^\d{6,10}$/.test(form.cedula.trim())) {
    errores.cedula = 'Cédula inválida (6-10 dígitos)';
  }

  if (!form.modelo) {
    errores.modelo = 'Selecciona un modelo';
  }

  if (!form.color) {
    errores.color = 'Selecciona un color';
  }

  return errores;
}

interface ReservaModalProps {
  visible: boolean;
  form: FormData;
  guardando: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

function ReservaModal({ visible, form, guardando, onClose, onConfirm }: ReservaModalProps) {
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalSheet}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <View style={styles.modalHeaderBar} />
            <Text style={styles.modalTitle}>Confirmar Reserva</Text>
            <BotonAnimado onPress={onClose} style={styles.modalCloseButton}>
              <MaterialCommunityIcons name="close" size={14} color={COLORS.grayText} />
            </BotonAnimado>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}>
            {/* Car placeholder */}
            <View style={styles.carPlaceholder}>
              <MaterialCommunityIcons name="car" size={48} color={COLORS.blue} />
              <Text style={styles.carPlaceholderLabel}>{'Imagen del vehículo'}</Text>
            </View>

            {/* Datos del cliente */}
            <View style={styles.infoSection}>
              <Text style={styles.sectionLabel}>{'DATOS DEL CLIENTE'}</Text>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>{'Nombres'}</Text>
                <Text style={styles.infoValue}>{form.nombres || '—'}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>{'Apellidos'}</Text>
                <Text style={styles.infoValue}>{form.apellidos || '—'}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>{'Cédula de Identidad'}</Text>
                <Text style={styles.infoValue}>{form.cedula || '—'}</Text>
              </View>
            </View>

            {/* Datos del vehículo */}
            <View style={styles.infoSection}>
              <Text style={styles.sectionLabel}>{'VEHÍCULO SELECCIONADO'}</Text>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>{'Modelo'}</Text>
                <Text style={styles.infoValue}>{form.modelo?.nombre || '—'}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>{'Color'}</Text>
                <View style={styles.colorValueRow}>
                  {form.color && (
                    <View style={[styles.colorDot, { backgroundColor: form.color.hex }]} />
                  )}
                  <Text style={styles.infoValue}>{form.color?.Color || '—'}</Text>
                </View>
              </View>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <Text style={styles.totalLabel}>{'Precio del vehículo'}</Text>
                <Text style={styles.totalValue}>{form.modelo?.precio || '—'}</Text>
              </View>
            </View>

            {/* Botones */}
            <BotonAnimado style={styles.primaryButton} onPress={onConfirm} disabled={guardando}>
              {guardando ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.primaryButtonText}>{'CONFIRMAR RESERVA'}</Text>
              )}
            </BotonAnimado>
            <BotonAnimado style={styles.cancelButton} onPress={onClose} disabled={guardando}>
              <Text style={styles.cancelButtonText}>{'Cancelar'}</Text>
            </BotonAnimado>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

interface State {
  form: FormData;
  modalVisible: boolean;
  exitoVisible: boolean;
  confirmacion: string;
  reservaCreada: ReservaCreada | null;
  modelos: Modelo[];
  cargandoModelos: boolean;
  errorModelos: string | null;
  errores: ErroresForm;
  intentado: boolean;
  guardandoReserva: boolean;
  descargandoQr: boolean;
}

export class ReservasScreen extends Component<ReservasProps, State> {
  state: State = {
    form: { nombres: '', apellidos: '', cedula: '', modelo: null, color: null },
    modalVisible: false,
    exitoVisible: false,
    confirmacion: '',
    reservaCreada: null,
    modelos: [],
    cargandoModelos: true,
    errorModelos: null,
    errores: {},
    intentado: false,
    guardandoReserva: false,
    descargandoQr: false,
  };

  qrRef = createRef<ViewShot>();

  componentDidMount() {
    this.cargarModelos();
  }

  componentDidUpdate(prevProps: ReservasProps) {
    const modeloAnterior = prevProps.route?.params?.modelo;
    const modeloActual = this.props.route?.params?.modelo;
    const colorAnterior = prevProps.route?.params?.colorId;
    const colorActual = this.props.route?.params?.colorId;
    if (modeloActual && (modeloActual !== modeloAnterior || colorActual !== colorAnterior)) {
      this.seleccionarModeloPorNombre(modeloActual, this.props.route?.params?.colorId);
    }
  }

  seleccionarModeloPorNombre = (nombre: string, colorId?: number) => {
    const objetivo = normalizarModelo(nombre);
    const modelo = this.state.modelos.find((item) => {
      const disponible = normalizarModelo(item.nombre);
      if (disponible === objetivo) return true;
      if (objetivo === 'KAIYI EQUTE') return disponible === 'VOLTUS DRIFT';
      if (objetivo === 'NEXUS PLUS') return disponible === 'VOLTUS APEX';
      if (objetivo === 'E4 MONTANERO') return disponible === 'VOLTUS NOVA';
      return false;
    });
    if (modelo) this.handleSeleccionarModelo(modelo, colorId);
  };

  cargarModelos = async () => {
    try {
      this.setState({ cargandoModelos: true, errorModelos: null });
      const [data, coloresBD] = await Promise.all([
        VehiculosService.obtenerVehiculos(),
        ColoresService.obtenerColores(),
      ]);
      const coloresPorId = new Map(
        coloresBD.map((color) => [
          color.id_color,
          {
            id_color: color.id_color,
            Color: color.Color,
            hex: HEX_POR_NOMBRE[color.Color] || '#94a3b8',
          },
        ])
      );
      const modelos: Modelo[] = data.map((v) => ({
        id: String(v.id_vehiculo),
        nombre: v.Nombre_Modelo,
        precio: formatearPrecio(v.Precio_USD),
        colores:
          v.colores?.map((color) => ({
            id_color: color.id_color,
            Color: color.Color,
            hex: HEX_POR_NOMBRE[color.Color] || '#94a3b8',
          })) ??
          (v.id_color != null && coloresPorId.has(v.id_color)
            ? [coloresPorId.get(v.id_color)!]
            : []),
      }));
      this.setState({ modelos, cargandoModelos: false }, () => {
        const modeloInicial = this.props.route?.params?.modelo;
        if (modeloInicial) {
          this.seleccionarModeloPorNombre(modeloInicial, this.props.route?.params?.colorId);
        }
      });
    } catch {
      this.setState({ cargandoModelos: false, errorModelos: 'No se pudieron cargar los modelos' });
    }
  };

  handleChange = (campo: 'nombres' | 'apellidos' | 'cedula', valor: string) => {
    this.setState((prev) => {
      const form = { ...prev.form, [campo]: valor };
      const errores = prev.intentado ? validarCampos(form) : prev.errores;
      return { form, errores };
    });
  };

  handleSeleccionarModelo = (modelo: Modelo, colorId?: number) => {
    this.setState((prev) => {
      const colorConservado = modelo.colores.find((color) => color.id_color === colorId);
      const colorAnterior = modelo.colores.find(
        (color) => color.id_color === prev.form.color?.id_color
      );
      const form = {
        ...prev.form,
        modelo,
        color: colorConservado ?? colorAnterior ?? modelo.colores[0] ?? null,
      };
      const errores = prev.intentado ? validarCampos(form) : prev.errores;
      return { form, errores };
    });
  };

  handleSeleccionarColor = (color: ColorDisponible) => {
    this.setState((prev) => {
      const form = { ...prev.form, color };
      const errores = prev.intentado ? validarCampos(form) : prev.errores;
      return { form, errores };
    });
  };

  handleReservar = () => {
    const errores = validarCampos(this.state.form);
    if (Object.keys(errores).length > 0) {
      this.setState({ errores, intentado: true });
      return;
    }
    this.setState({ modalVisible: true, errores: {} });
  };

  handleConfirmar = async () => {
    const { form } = this.state;
    this.setState({ guardandoReserva: true });
    try {
      const reserva = await ReservasService.crearReserva({
        nombres: form.nombres.trim(),
        apellidos: form.apellidos.trim(),
        cedula_identidad: form.cedula.trim(),
        modelo: form.modelo!.nombre,
        color: form.color!.id_color,
      });
      if (!reserva?.Codigo_Reserva) {
        throw new Error('La base de datos no devolvió el código de reserva generado.');
      }
      this.setState({
        modalVisible: false,
        guardandoReserva: false,
        exitoVisible: true,
        confirmacion: reserva.Codigo_Reserva,
        reservaCreada: reserva,
      });
    } catch {
      this.setState({ guardandoReserva: false });
      Alert.alert('Error', 'No se pudo guardar la reserva. Intenta de nuevo.');
    }
  };

  handleDescargarQr = async () => {
    if (!this.state.confirmacion || this.state.descargandoQr || !this.qrRef.current) return;
    this.setState({ descargandoQr: true });
    try {
      const permiso = await MediaLibrary.requestPermissionsAsync();
      /* La captura y la opción de compartir también sirven cuando Expo Go no concede galería. */
      if (!permiso.granted && !(await Sharing.isAvailableAsync())) {
        Alert.alert('Permiso necesario', 'Permite el acceso a fotos para guardar el código QR.');
        return;
      }
      const uri = await captureRef(this.qrRef.current, {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
        width: 512,
        height: 512,
      });
      const archivo = await FileSystem.getInfoAsync(uri);
      if (!archivo.exists) throw new Error('La captura PNG no se generó.');
      const destino = `${FileSystem.cacheDirectory}QuantumApp_Reserva_${this.state.confirmacion.replace(/[^a-zA-Z0-9_-]/g, '_')}_QR.png`;
      await FileSystem.copyAsync({ from: uri, to: destino });
      if (!permiso.granted) {
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(destino, { mimeType: 'image/png', dialogTitle: 'Exportar código QR' });
          Alert.alert('Código QR listo', 'Elige dónde guardar o compartir la imagen.');
          return;
        }
        Alert.alert('Permiso necesario', 'No se concedieron los permisos necesarios para guardar la imagen. Puedes utilizar la opción de compartir para exportar tu código QR.');
        return;
      }
      const asset = await MediaLibrary.createAssetAsync(destino);
      try {
        const album = await MediaLibrary.getAlbumAsync('QuantumApp');
        if (album) await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
        else await MediaLibrary.createAlbumAsync('QuantumApp', asset, false);
      } catch {
        // El asset ya está guardado en la galería aunque la creación del álbum falle.
      }
      Alert.alert('Código QR guardado', 'La imagen se guardó correctamente en tus fotos.');
    } catch {
      Alert.alert('No se pudo guardar', 'Intenta descargar el código QR nuevamente.');
    } finally {
      this.setState({ descargandoQr: false });
    }
  };

  render() {
    const {
      form,
      modalVisible,
      exitoVisible,
      confirmacion,
      reservaCreada,
      modelos,
      cargandoModelos,
      errorModelos,
      errores,
      guardandoReserva,
      descargandoQr,
    } = this.state;
    const coloresDisponibles = form.modelo?.colores ?? [];
    const hayErrorres = Object.keys(errores).length > 0;
    const isFormValid =
      form.nombres.trim() &&
      form.apellidos.trim() &&
      /^\d{6,10}$/.test(form.cedula.trim()) &&
      form.modelo &&
      form.color;

    return (
      <SafeAreaView style={styles.root}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.navy} />

        {/* Header */}
        <View style={styles.header}>
          <LoginButton onPress={() => {}} />
        </View>

        <ScrollView
          style={styles.scroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120 }}>
          {/* Banner */}
          <View style={styles.banner}>
            <View style={styles.bannerText}>
              <Text style={styles.bannerTitle}>{'Reserva ahora,\nmaneja el futuro'}</Text>
              <Text style={styles.bannerSubtitle}>
                {'Completa tus datos y\nconfirma tu reserva'}
              </Text>
            </View>
            <View style={styles.bannerIconWrap}>
              <MaterialCommunityIcons name="car-sports" size={70} color={COLORS.white} />
            </View>
          </View>

          {/* Formulario */}
          <View style={[styles.formCard, shadowForm]}>
            <Text style={styles.formSectionTitle}>{'Datos Personales'}</Text>

            <Text style={styles.inputLabel}>{'Nombres'}</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Ej. Juan"
              placeholderTextColor={COLORS.grayMid}
              value={form.nombres}
              onChangeText={(v) => this.handleChange('nombres', v)}
            />
            {errores.nombres && <Text style={styles.fieldError}>{errores.nombres}</Text>}

            <Text style={styles.inputLabel}>{'Apellidos'}</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Ej. Pérez Mamani"
              placeholderTextColor={COLORS.grayMid}
              value={form.apellidos}
              onChangeText={(v) => this.handleChange('apellidos', v)}
            />
            {errores.apellidos && <Text style={styles.fieldError}>{errores.apellidos}</Text>}

            <Text style={styles.inputLabel}>{'Cédula de Identidad'}</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Ej. 12345678"
              placeholderTextColor={COLORS.grayMid}
              keyboardType="number-pad"
              value={form.cedula}
              onChangeText={(v) => this.handleChange('cedula', v)}
            />
            {errores.cedula && <Text style={styles.fieldError}>{errores.cedula}</Text>}

            <Text style={[styles.formSectionTitle, styles.formSectionTitleMt]}>
              {'Selecciona tu Modelo'}
            </Text>
            {cargandoModelos ? (
              <ActivityIndicator color={COLORS.primary} style={{ marginVertical: 16 }} />
            ) : errorModelos ? (
              <Text style={styles.fieldError}>{errorModelos}</Text>
            ) : (
              modelos.map((m) => {
                const selected = form.modelo?.id === m.id;
                return (
                  <BotonAnimado
                    key={m.id}
                    style={[
                      styles.modelOption,
                      selected ? styles.modelOptionSelected : styles.modelOptionUnselected,
                    ]}
                    onPress={() => this.handleSeleccionarModelo(m)}>
                    <View style={styles.modelEmojiWrap}>
                      <MaterialCommunityIcons name="car" size={36} color={COLORS.blue} />
                    </View>
                    <View style={styles.modelOptionInfo}>
                      <Text
                        style={[
                          styles.modelOptionName,
                          selected
                            ? styles.modelOptionNameSelected
                            : styles.modelOptionNameUnselected,
                        ]}>
                        {m.nombre}
                      </Text>
                      <Text style={styles.modelTotalPrice}>{m.precio}</Text>
                    </View>
                    <View
                      style={[
                        styles.radioCircle,
                        selected ? styles.radioCircleSelected : styles.radioCircleUnselected,
                      ]}>
                      {selected && <View style={styles.radioDot} />}
                    </View>
                  </BotonAnimado>
                );
              })
            )}
            {errores.modelo && <Text style={styles.fieldError}>{errores.modelo}</Text>}

            <Text style={[styles.formSectionTitle, styles.formSectionTitleMt]}>
              {'Elige tu Color'}
            </Text>
            {coloresDisponibles.length > 0 ? (
              <View style={styles.colorsWrap}>
                {coloresDisponibles.map((c) => {
                  const selected = form.color?.id_color === c.id_color;
                  return (
                    <BotonAnimado
                      key={c.id_color}
                      style={[styles.colorOption, { width: COLOR_ITEM_WIDTH }]}
                      onPress={() => this.handleSeleccionarColor(c)}>
                      <View
                        style={[
                          styles.colorDotCircle,
                          shadowColorDot,
                          { backgroundColor: c.hex },
                          styles.colorDotBorder,
                          selected && styles.colorDotSelected,
                        ]}>
                        {selected && <MaterialCommunityIcons name="check" size={18} color="#fff" />}
                      </View>
                      <Text
                        style={[
                          styles.colorLabel,
                          selected ? styles.colorLabelSelected : styles.colorLabelUnselected,
                        ]}>
                        {c.Color}
                      </Text>
                    </BotonAnimado>
                  );
                })}
              </View>
            ) : form.modelo ? (
              <Text style={styles.emptyText}>{'No hay colores disponibles para este modelo'}</Text>
            ) : (
              <Text style={styles.emptyText}>{'Primero selecciona un modelo'}</Text>
            )}
            {errores.color && <Text style={styles.fieldError}>{errores.color}</Text>}

            <BotonAnimado
              style={[styles.submitButton, styles.submitButtonActive]}
              onPress={this.handleReservar}>
              <Text style={styles.primaryButtonText}>{'CONFIRMAR RESERVA'}</Text>
            </BotonAnimado>

            {!isFormValid && !hayErrorres && (
              <Text style={styles.helperText}>{'Completa todos los campos para continuar'}</Text>
            )}
          </View>
        </ScrollView>

        {/* Modal de confirmación */}
        <ReservaModal
          visible={modalVisible}
          form={form}
          guardando={guardandoReserva}
          onClose={() => this.setState({ modalVisible: false })}
          onConfirm={this.handleConfirmar}
        />

        {/* Modal de éxito */}
        <Modal
          visible={exitoVisible}
          animationType="fade"
          transparent
          statusBarTranslucent
          onRequestClose={() => this.setState({ exitoVisible: false })}>
          <View style={styles.successOverlay}>
            <View style={styles.successSheet}>
              <View style={styles.successHeader}>
                <View style={styles.successHeaderSpacer} />
                <Text style={styles.successTitle}>{'¡RESERVA EXITOSA!'}</Text>
                <BotonAnimado
                  style={styles.successCloseButton}
                  onPress={() => this.setState({ exitoVisible: false })}
                  accessibilityLabel="Cerrar confirmación">
                  <MaterialCommunityIcons name="close" size={20} color={COLORS.grayText} />
                </BotonAnimado>
              </View>
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.successScrollContent}>
                <View style={styles.successIconWrap}>
                  <MaterialCommunityIcons name="check" size={30} color={COLORS.white} />
                </View>
                <View style={styles.successCarPlaceholder}>
                  <MaterialCommunityIcons name="car" size={56} color={COLORS.blue} />
                </View>

                <View style={styles.infoSection}>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>{'Vehículo'}</Text>
                    <Text style={styles.infoValue}>{form.modelo?.nombre}</Text>
                  </View>
                  <View style={styles.divider} />
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>{'Color'}</Text>
                    <Text style={styles.infoValue}>{form.color?.Color}</Text>
                  </View>
                  <View style={styles.divider} />
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>{'Nº Confirmación'}</Text>
                    <Text style={styles.confirmationValue}>{confirmacion}</Text>
                  </View>
                  {reservaCreada && (
                    <>
                      <View style={styles.divider} />
                      <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>{'Fecha'}</Text>
                        <Text style={styles.infoValue}>{reservaCreada.Fecha_Reserva}</Text>
                      </View>
                      <View style={styles.divider} />
                      <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>{'Estado'}</Text>
                        <Text style={styles.infoValue}>{reservaCreada.Estado}</Text>
                      </View>
                    </>
                  )}
                </View>

                <View style={styles.nextStepsBox}>
                  <Text style={styles.nextStepsTitle}>{'Próximos Pasos'}</Text>
                  <Text style={styles.nextStepsItem}>
                    {'• Un asesor de QuantumApp se pondrá en contacto'}
                  </Text>
                </View>

                <ViewShot ref={this.qrRef} style={styles.qrDownloadFrame}>
                  <ReservaQr codigo={confirmacion} />
                </ViewShot>

                <BotonAnimado
                  style={styles.downloadQrButton}
                  onPress={this.handleDescargarQr}
                  disabled={descargandoQr}>
                  {descargandoQr ? (
                    <ActivityIndicator color={COLORS.white} />
                  ) : (
                    <>
                      <MaterialCommunityIcons name="download" size={18} color={COLORS.white} />
                      <Text style={styles.primaryButtonText}>{'Descargar código QR'}</Text>
                    </>
                  )}
                </BotonAnimado>

                <BotonAnimado
                  style={styles.primaryButton}
                  onPress={() =>
                    this.setState({
                      exitoVisible: false,
                      form: { nombres: '', apellidos: '', cedula: '', modelo: null, color: null },
                      confirmacion: '',
                      reservaCreada: null,
                      errores: {},
                      intentado: false,
                    })
                  }>
                  <Text style={styles.primaryButtonText}>{'IR A INICIO'}</Text>
                </BotonAnimado>
              </ScrollView>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  }
}

export default ReservasScreen;
