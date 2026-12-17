import React, { ReactNode, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';

type Props = {
  children: ReactNode;
  enableReflection?: boolean;
  onPress?: () => void;
  style?: ViewStyle | ViewStyle[];
  radius?: number;
  imageGlow?: boolean;
};

export default function ReflectionCard({
  children,
  enableReflection = false,
  onPress,
  style,
  radius = 14,
  imageGlow = false,
}: Props) {
  const shine = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const reduce = useRef(false);
  const [width, setWidth] = useState(260);

  useEffect(() => {
    let active = true;
    const update = (value: boolean) => {
      reduce.current = value;
      if (value) {
        shine.stopAnimation();
        glow.stopAnimation();
      }
    };
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => active && update(value));
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', update);
    return () => {
      active = false;
      subscription.remove();
      shine.stopAnimation();
      glow.stopAnimation();
    };
  }, [glow, shine]);

  if (!enableReflection) return <View style={style}>{children}</View>;
  const start = () => {
    if (reduce.current) return;
    glow.setValue(0);
    Animated.timing(glow, { toValue: 1, duration: 180, useNativeDriver: true }).start();
    shine.setValue(0);
    Animated.timing(shine, { toValue: 1, duration: 820, useNativeDriver: true }).start();
  };
  const offset = shine.interpolate({ inputRange: [0, 1], outputRange: [-width * 1.4, width * 1.4] });
  return (
    <Pressable onPress={onPress} onPressIn={start} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <View style={[styles.card, { borderRadius: radius }, style]}>
        {imageGlow && <Svg pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Defs><RadialGradient id="halo" cx="50%" cy="78%" rx="48%" ry="28%"><Stop offset="0" stopColor="#9db69d" stopOpacity="0.34" /><Stop offset="1" stopColor="#ffffff" stopOpacity="0" /></RadialGradient></Defs>
          <Ellipse cx="50%" cy="78%" rx="48%" ry="28%" fill="url(#halo)" />
        </Svg>}
        <Animated.View pointerEvents="none" style={[styles.glow, { opacity: glow }]} />
        <LinearGradient pointerEvents="none" colors={['transparent', 'rgba(120,160,160,.7)', 'transparent']} style={styles.edge} />
        <Animated.View pointerEvents="none" style={[styles.shine, { transform: [{ translateX: offset }, { skewX: '-20deg' }] }]}>
          <LinearGradient colors={['transparent', 'rgba(180,190,200,.05)', 'rgba(180,190,200,.25)', 'rgba(180,190,200,.05)', 'transparent']} style={StyleSheet.absoluteFill} />
        </Animated.View>
        <View style={styles.content}>{children}</View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { position: 'relative', overflow: 'hidden' },
  content: { position: 'relative', zIndex: 2 },
  glow: { ...StyleSheet.absoluteFillObject, borderWidth: 1, borderColor: '#9db69d', shadowColor: '#9db69d', shadowOpacity: .28, shadowRadius: 12, elevation: 4 },
  edge: { position: 'absolute', top: 0, left: 0, right: 0, height: 2, zIndex: 3 },
  shine: { position: 'absolute', top: -20, bottom: -20, left: 0, width: '34%', zIndex: 3 },
});
