import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { SwipeDirection } from '../types';
import { colors, shadow } from '../theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ActionConfig {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  label: string;
  size: number;
  iconSize: number;
}

const CONFIG: Record<SwipeDirection, ActionConfig> = {
  dislike: { icon: 'close', color: colors.dislike, label: 'Swipe Left', size: 58, iconSize: 28 },
  unsure: { icon: 'help', color: colors.unsure, label: 'Not Sure', size: 48, iconSize: 22 },
  super: { icon: 'star', color: colors.super, label: 'Super Like', size: 48, iconSize: 22 },
  like: { icon: 'heart', color: colors.like, label: 'Swipe Right', size: 58, iconSize: 28 },
};

interface ActionButtonProps {
  direction: SwipeDirection;
  onPress: () => void;
  disabled?: boolean;
}

/** Circular icon button used below the swipe deck. Mirrors a swipe gesture. */
export default function ActionButton({ direction, onPress, disabled }: ActionButtonProps) {
  const cfg = CONFIG[direction];
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <View style={styles.wrap}>
      <AnimatedPressable
        accessibilityRole="button"
        accessibilityLabel={cfg.label}
        disabled={disabled}
        onPressIn={() => (scale.value = withSpring(0.88, { damping: 12 }))}
        onPressOut={() => (scale.value = withSpring(1, { damping: 10 }))}
        onPress={onPress}
        style={[
          styles.button,
          {
            width: cfg.size,
            height: cfg.size,
            borderRadius: cfg.size / 2,
            backgroundColor: cfg.color,
          },
          disabled && styles.disabled,
          animStyle,
        ]}
      >
        <Ionicons name={cfg.icon} size={cfg.iconSize} color="#FFFFFF" />
      </AnimatedPressable>
      <Text style={styles.label}>{cfg.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: 8,
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow(8),
  },
  disabled: {
    opacity: 0.4,
  },
  label: {
    color: colors.textFaint,
    fontSize: 11,
    fontWeight: '600',
  },
});
