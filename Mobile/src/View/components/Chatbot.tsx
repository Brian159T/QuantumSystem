import BotonAnimado from './BotonAnimado';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import ChatbotService, {
  type EventoChatbot,
  type FuenteChatbot,
  type TurnoHistorial,
} from '../../Model/ChatbotService';
import { styles } from '../../styles/Chatbot.styles';

interface Mensaje extends TurnoHistorial {
  id: string;
  hora: string;
  pendiente?: boolean;
  error?: boolean;
  fuentes?: FuenteChatbot[];
}

const MENSAJE_INICIAL: Mensaje = {
  id: '0',
  rol: 'assistant',
  texto:
    '¡Hola! Soy el asistente de Quantum. Pregúntame por los vehículos eléctricos, las estaciones de carga o los talleres autorizados.',
  hora: '',
};

const PREGUNTAS_SUGERIDAS = [
  '¿Qué vehículos eléctricos tienen?',
  '¿Cuáles son las estaciones de carga?',
  '¿Dónde puedo reparar mi auto?',
];

const horaActual = () =>
  new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' });

function historialDe(mensajes: Mensaje[]): TurnoHistorial[] {
  return mensajes
    .filter((mensaje) => mensaje.id !== '0' && !mensaje.pendiente && !mensaje.error)
    .map(({ rol, texto }) => ({ rol, texto }))
    .slice(-6);
}

interface ChatbotProps {
  bottomOffset?: number;
}

const Chatbot = ({ bottomOffset = 28 }: ChatbotProps) => {
  const [visible, setVisible] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>([MENSAJE_INICIAL]);
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [enLinea, setEnLinea] = useState<boolean | null>(null);
  const [estadoTexto, setEstadoTexto] = useState('Conectando...');
  const listaRef = useRef<FlatList<Mensaje>>(null);
  const contadorRef = useRef(0);

  useEffect(() => {
    let activo = true;
    ChatbotService.obtenerEstado()
      .then((estado) => {
        if (!activo) return;
        setEnLinea(estado.enLinea);
        setEstadoTexto(estado.enLinea ? 'En línea' : estado.mensaje);
      })
      .catch(() => {
        if (!activo) return;
        setEnLinea(false);
        setEstadoTexto('Sin conexión con la IA');
      });
    return () => {
      activo = false;
    };
  }, []);

  useEffect(() => {
    if (mensajes.length > 0) {
      requestAnimationFrame(() => listaRef.current?.scrollToEnd({ animated: true }));
    }
  }, [mensajes]);

  const enviar = async (contenido: string) => {
    const pregunta = contenido.trim();
    if (!pregunta || enviando || enLinea === false) return;

    const historial = historialDe(mensajes);
    contadorRef.current += 1;
    const idUsuario = `usuario-${contadorRef.current}`;
    const idAsistente = `asistente-${contadorRef.current}`;
    setMensajes((previo) => [
      ...previo,
      { id: idUsuario, rol: 'user', texto: pregunta, hora: horaActual() },
      { id: idAsistente, rol: 'assistant', texto: '', hora: '', pendiente: true },
    ]);
    setTexto('');
    setEnviando(true);

    try {
      let acumulado = '';
      await ChatbotService.preguntarEnStream(pregunta, historial, (evento: EventoChatbot) => {
        if (evento.tipo === 'token') {
          acumulado += evento.texto;
          setMensajes((previo) =>
            previo.map((mensaje) =>
              mensaje.id === idAsistente ? { ...mensaje, texto: acumulado } : mensaje
            )
          );
        } else if (evento.tipo === 'fin') {
          setMensajes((previo) =>
            previo.map((mensaje) =>
              mensaje.id === idAsistente
                ? {
                    ...mensaje,
                    texto: evento.texto || acumulado,
                    fuentes: evento.fuentes,
                    pendiente: false,
                    hora: horaActual(),
                  }
                : mensaje
            )
          );
        } else if (evento.tipo === 'error') {
          setMensajes((previo) =>
            previo.map((mensaje) =>
              mensaje.id === idAsistente
                ? { ...mensaje, texto: evento.mensaje, pendiente: false, error: true }
                : mensaje
            )
          );
        }
      });
      setMensajes((previo) =>
        previo.map((mensaje) =>
          mensaje.id === idAsistente
            ? { ...mensaje, pendiente: false, hora: mensaje.hora || horaActual() }
            : mensaje
        )
      );
    } catch (error) {
      setMensajes((previo) =>
        previo.map((mensaje) =>
          mensaje.id === idAsistente
            ? {
                ...mensaje,
                texto: error instanceof Error ? error.message : 'No se pudo obtener respuesta.',
                pendiente: false,
                error: true,
                hora: horaActual(),
              }
            : mensaje
        )
      );
    } finally {
      setEnviando(false);
    }
  };

  const renderMensaje = ({ item }: { item: Mensaje }) => {
    const esUsuario = item.rol === 'user';
    return (
      <View style={[styles.burbuja, esUsuario ? styles.burbujaUsuario : styles.burbujaAsistente]}>
        {item.pendiente && !item.texto ? (
          <ActivityIndicator size="small" color="#2fb676" />
        ) : (
          <>
            {item.error && (
              <MaterialCommunityIcons name="alert-circle-outline" size={15} color="#fca5a5" />
            )}
            <Text style={[styles.burbujaTexto, esUsuario && styles.burbujaTextoUsuario]}>
              {item.texto}
            </Text>
            {!!item.fuentes?.length && (
              <Text style={styles.fuentesTexto}>
                {item.fuentes.length} fuente{item.fuentes.length === 1 ? '' : 's'} del catálogo
              </Text>
            )}
          </>
        )}
        {item.hora ? <Text style={styles.burbujaHora}>{item.hora}</Text> : null}
      </View>
    );
  };

  return (
    <>
      <BotonAnimado
        activeOpacity={0.85}
        onPress={() => setVisible(true)}
        style={[styles.fab, { bottom: bottomOffset }]}
        accessibilityLabel="Abrir chat del asistente">
        <MaterialCommunityIcons name="chat" size={26} color="#ffffff" />
        <View style={styles.fabPunto} />
      </BotonAnimado>

      <Modal
        visible={visible}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => setVisible(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalFondo}>
          <Pressable style={styles.zonaFuera} onPress={() => setVisible(false)} />
          <View style={styles.panel}>
            <View style={styles.panelBarra} />
            <View style={styles.header}>
              <View style={styles.headerAvatar}>
                <MaterialCommunityIcons name="robot-happy-outline" size={18} color="#2fb676" />
              </View>
              <View style={styles.headerInfo}>
                <Text style={styles.headerTitulo}>Asistente Quantum</Text>
                <View style={styles.headerEstado}>
                  <View
                    style={[
                      styles.headerEstadoPunto,
                      enLinea === false && styles.headerEstadoError,
                    ]}
                  />
                  <Text style={styles.headerEstadoTexto}>{estadoTexto}</Text>
                </View>
              </View>
              <Pressable onPress={() => setVisible(false)} hitSlop={12} style={styles.botonCerrar}>
                <MaterialCommunityIcons name="close" size={18} color="rgba(255,255,255,0.50)" />
              </Pressable>
            </View>

            <FlatList
              ref={listaRef}
              data={mensajes}
              keyExtractor={(item) => item.id}
              renderItem={renderMensaje}
              contentContainerStyle={styles.listaContenido}
              style={styles.lista}
              keyboardShouldPersistTaps="handled"
              onContentSizeChange={() => listaRef.current?.scrollToEnd({ animated: false })}
            />

            {mensajes.length === 1 && enLinea !== false && (
              <View style={styles.sugerencias}>
                {PREGUNTAS_SUGERIDAS.map((sugerencia) => (
                  <Pressable
                    key={sugerencia}
                    style={styles.sugerencia}
                    onPress={() => void enviar(sugerencia)}>
                    <Text style={styles.sugerenciaTexto}>{sugerencia}</Text>
                  </Pressable>
                ))}
              </View>
            )}

            <View style={styles.inputBar}>
              <View style={styles.inputContenedor}>
                <TextInput
                  style={styles.input}
                  placeholder="Escribe tu mensaje..."
                  placeholderTextColor="rgba(255,255,255,0.35)"
                  value={texto}
                  onChangeText={setTexto}
                  multiline
                  editable={!enviando && enLinea !== false}
                  onSubmitEditing={() => void enviar(texto)}
                  returnKeyType="send"
                />
              </View>
              <BotonAnimado
                activeOpacity={0.8}
                onPress={() => void enviar(texto)}
                disabled={!texto.trim() || enviando || enLinea === false}
                style={[
                  styles.botonEnviar,
                  (!texto.trim() || enviando || enLinea === false) && styles.botonEnviarInactivo,
                ]}>
                {enviando ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <MaterialCommunityIcons name="send" size={18} color="#ffffff" />
                )}
              </BotonAnimado>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
};

export default Chatbot;
