import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { StyleSheet, View } from 'react-native';
import { MOBILE_THEME } from '../../styles/mobileTheme';

export default function HeaderWave() {
  return (
    <View pointerEvents="none" style={styles.container}>
      <LinearGradient
        colors={['rgba(23,43,54,0)', MOBILE_THEME.navy, MOBILE_THEME.blue, MOBILE_THEME.sky]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Svg
        style={styles.wave}
        width="100%"
        height={64}
        viewBox="0 0 390 64"
        preserveAspectRatio="none">
        <Path
          d="M0 8 C95 55 170 2 260 25 S350 58 390 12 V64 H0 Z"
          fill={MOBILE_THEME.sky}
          opacity={0.72}
        />
        <Path
          d="M0 34 C110 2 170 53 270 39 S350 20 390 38 V64 H0 Z"
          fill="#B7D8EE"
          opacity={0.55}
        />
        <Path
          d="M0 49 C105 12 180 55 275 48 S350 38 390 51 V64 H0 Z"
          fill={MOBILE_THEME.backgroundLight}
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 0 },
  wave: { position: 'absolute', left: 0, right: 0, bottom: -1 },
});
