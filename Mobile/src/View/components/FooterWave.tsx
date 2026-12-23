import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { StyleSheet, View } from 'react-native';

interface Props {
  posicion?: 'inferior' | 'central';
}

/** Onda compartida. Permanece fuera de los ScrollView y no intercepta toques. */
export default function FooterWave({ posicion = 'inferior' }: Props) {
  return (
    <View
      pointerEvents="none"
      style={[styles.container, posicion === 'central' && styles.containerCentral]}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 1440 240"
        preserveAspectRatio="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants">
        <Defs>
          <LinearGradient id="footerLight" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#A7CFF8" stopOpacity="0.08" />
            <Stop offset="0.38" stopColor="#2789EA" stopOpacity="0.82" />
            <Stop offset="1" stopColor="#105BB2" stopOpacity="0.94" />
          </LinearGradient>
          <LinearGradient id="footerMid" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#07366D" stopOpacity="0.2" />
            <Stop offset="0.48" stopColor="#105BB2" stopOpacity="0.94" />
            <Stop offset="1" stopColor="#07366D" />
          </LinearGradient>
          <LinearGradient id="footerDark" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#041D3D" stopOpacity="0.82" />
            <Stop offset="0.55" stopColor="#07366D" />
            <Stop offset="1" stopColor="#041D3D" />
          </LinearGradient>
        </Defs>
        <Path
          fill="url(#footerLight)"
          d="M0 180 C170 112 320 216 510 174 S790 86 1000 140 S1260 226 1440 112 L1440 240 H0 Z"
        />
        <Path
          fill="url(#footerMid)"
          d="M0 204 C210 142 370 232 570 192 S870 108 1080 156 S1280 214 1440 84 L1440 240 H0 Z"
        />
        <Path
          fill="url(#footerDark)"
          d="M0 226 C250 170 414 244 650 211 S950 140 1160 180 S1340 166 1440 68 L1440 240 H0 Z"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 180,
    zIndex: 0,
  },
  containerCentral: {
    top: 0,
    bottom: undefined,
    height: '100%',
    opacity: 0.18,
    transform: [{ rotate: '-16deg' }, { scale: 1.32 }],
  },
});
