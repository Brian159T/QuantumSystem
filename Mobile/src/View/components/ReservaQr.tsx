import React, { useMemo } from 'react';
import * as QRCode from 'qrcode';
import Svg, { G, Rect } from 'react-native-svg';
import { Text, View } from 'react-native';

interface ReservaQrProps {
  codigo: string;
}

export default function ReservaQr({ codigo }: ReservaQrProps) {
  const matriz = useMemo(() => {
    const texto = String(codigo || '').trim();
    if (!texto) return null;
    try {
      return QRCode.create(texto, { errorCorrectionLevel: 'M' }).modules;
    } catch {
      return null;
    }
  }, [codigo]);

  if (!matriz) {
    return (
      <Text style={{ color: '#b42318', textAlign: 'center' }}>
        No se pudo generar el código QR.
      </Text>
    );
  }

  const modulo = matriz.size;
  const margen = 2;
  const total = modulo + margen * 2;

  return (
    <View style={{ alignItems: 'center', marginVertical: 12 }}>
      <Svg width={220} height={220} viewBox={`0 0 ${total} ${total}`}>
        <Rect x={0} y={0} width={total} height={total} fill="#ffffff" />
        <G transform={`translate(${margen} ${margen})`}>
          {Array.from(matriz.data).map((activo, indice) => {
            if (!activo) return null;
            const x = indice % modulo;
            const y = Math.floor(indice / modulo);
            return <Rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#000000" />;
          })}
        </G>
      </Svg>
      <Text style={{ marginTop: 8, fontSize: 11, color: '#64748b' }}>
        Escanea este código para identificar tu reserva
      </Text>
    </View>
  );
}
