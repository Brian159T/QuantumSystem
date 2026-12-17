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

export default function ReflectionCard({
  children,
  enableReflection = false,
  onPress,
  style,
  radius = 14,
  imageGlow = false,
}: Props) {
  return <View style={style}>{children}</View>;
}
