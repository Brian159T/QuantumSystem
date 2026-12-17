import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline, Rect, Text as SvgText } from 'react-native-svg';
import type { ReporteGraficos, TipoReporte } from '../../Model/ReportesService';

export default function ReporteGraficoNativo({ tipo, reporte }: { tipo: TipoReporte; reporte: ReporteGraficos }) {
  const ancho = 320;
  const alto = 190;
  const color = '#2fb676';
  if (tipo === 'estaciones' || tipo === 'red') {
    const datos = reporte.estaciones.estados;
    const maximo = Math.max(1, ...datos.map(([, valor]) => valor));
    return <View style={styles.wrap}><Svg width="100%" height={alto} viewBox={`0 0 ${ancho} ${alto}`}>
      <Line x1="35" y1="15" x2="35" y2="160" stroke="#9aa8a2" />
      <Line x1="35" y1="160" x2="305" y2="160" stroke="#9aa8a2" />
      {datos.map(([nombre, valor], indice) => { const x = 52 + indice * Math.max(42, 245 / Math.max(1, datos.length)); const h = (valor / maximo) * 125; return <React.Fragment key={nombre}><Rect x={x} y={160 - h} width="24" height={h} rx="5" fill={color} /><SvgText x={x + 12} y="178" fontSize="8" fill="#454545" textAnchor="middle">{nombre.slice(0, 10)}</SvgText><SvgText x={x + 12} y={155 - h} fontSize="9" fill="#1c1c1c" textAnchor="middle">{valor}</SvgText></React.Fragment>; })}
    </Svg><Text style={styles.caption}>{reporte.estaciones.total} estaciones registradas · {reporte.estaciones.disponibles} disponibles</Text></View>;
  }
  if (tipo === 'modelo') {
    const datos = reporte.reservas.modelos ?? [];
    const maximo = Math.max(1, ...datos.map(([, valor]) => valor));
    return <View style={styles.wrap}><Svg width="100%" height={alto} viewBox={`0 0 ${ancho} ${alto}`}>
      {datos.slice(0, 6).map(([nombre, valor], indice) => { const y = 22 + indice * 23; const w = (valor / maximo) * 235; return <React.Fragment key={nombre}><SvgText x="2" y={y + 10} fontSize="9" fill="#454545">{nombre.slice(0, 18)}</SvgText><Rect x="75" y={y} width={w} height="14" rx="5" fill="#4d9fff" /><SvgText x={82 + w} y={y + 10} fontSize="9" fill="#1c1c1c">{valor}</SvgText></React.Fragment>; })}
    </Svg><Text style={styles.caption}>Ranking real de reservas de los últimos {reporte.periodoDias} días</Text></View>;
  }
  const datos = reporte.reservas.dias ?? [];
  const maximo = Math.max(1, ...datos.map(([, valor]) => valor));
  const puntos = datos.map(([, valor], indice) => `${35 + indice * (270 / Math.max(1, datos.length - 1))},${155 - (valor / maximo) * 125}`).join(' ');
  return <View style={styles.wrap}><Svg width="100%" height={alto} viewBox={`0 0 ${ancho} ${alto}`}>
    <Line x1="35" y1="15" x2="35" y2="160" stroke="#9aa8a2" /><Line x1="35" y1="160" x2="305" y2="160" stroke="#9aa8a2" />
    <Polyline points={puntos} fill="none" stroke={color} strokeWidth="3" />
    {datos.map(([, valor], indice) => <Circle key={indice} cx={35 + indice * (270 / Math.max(1, datos.length - 1))} cy={155 - (valor / maximo) * 125} r="3" fill={color} />)}
  </Svg><Text style={styles.caption}>{reporte.reservas.total} reservas · {reporte.reservas.pendientes} pendientes · actualizado desde PostgreSQL</Text></View>;
}

const styles = StyleSheet.create({ wrap: { backgroundColor: '#ffffff', borderRadius: 10, padding: 6 }, caption: { color: '#454545', fontSize: 11, marginTop: 4 } });
