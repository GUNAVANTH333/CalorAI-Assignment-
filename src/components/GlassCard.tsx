import { BlurView } from 'expo-blur';
import React from 'react';
import { Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radius, shadow } from '../theme';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
  /** Border radius of the glass surface. */
  borderRadius?: number;
  /** Disable the drop shadow (e.g. when nested). */
  noShadow?: boolean;
}

/**
 * Frosted-glass surface.
 *
 * iOS: uses expo-blur's native BlurView (real backdrop blur) with a faint white
 * overlay + hairline border, per the brief's glass-morphism spec.
 *
 * Android: native backdrop blur is unreliable / can render empty, so we fall
 * back to a semi-transparent solid fill with the same border, radius and
 * elevation. This guarantees the card never looks broken or empty on Android.
 * (Documented as a deliberate trade-off in the README.)
 */
export default function GlassCard({
  children,
  style,
  intensity = 24,
  borderRadius = radius.lg,
  noShadow = false,
}: GlassCardProps) {
  const shadowStyle = noShadow ? null : shadow(10);

  if (Platform.OS === 'ios') {
    return (
      <View style={[styles.shadowWrap, shadowStyle, { borderRadius }, style]}>
        <BlurView intensity={intensity} tint="dark" style={[styles.fill, { borderRadius }]}>
          <View style={[styles.overlay, { borderRadius }]}>{children}</View>
        </BlurView>
      </View>
    );
  }

  // Android (and web) fallback: translucent solid surface.
  return (
    <View style={[styles.shadowWrap, shadowStyle, { borderRadius }, style]}>
      <View style={[styles.fill, styles.androidFallback, { borderRadius }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  shadowWrap: {
    // shadow lives here so it isn't clipped by the inner overflow:hidden
  },
  fill: {
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.glassBorder,
  },
  overlay: {
    flex: 1,
    backgroundColor: colors.glassOverlay,
  },
  androidFallback: {
    backgroundColor: colors.glassFallback,
  },
});
