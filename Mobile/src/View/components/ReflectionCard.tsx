import React, { ReactNode } from 'react';
import { View, ViewStyle } from 'react-native';

type Props = {
  children: ReactNode;
  enableReflection?: boolean;
  onPress?: () => void;
  style?: ViewStyle | ViewStyle[];
  radius?: number;
  imageGlow?: boolean;
};

export default function ReflectionCard({ children, style, radius = 14 }: Props) {
  return (
    <View style={[styles.card, { borderRadius: radius }, style]}>
      <View
        pointerEvents="none"
        style={[styles.topStripe, { borderTopLeftRadius: radius, borderTopRightRadius: radius }]}
      />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = {
  card: { position: 'relative' as const, overflow: 'hidden' as const },
  content: { position: 'relative' as const, zIndex: 1 },
  topStripe: {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: '#000000',
    zIndex: 2,
  },
};
