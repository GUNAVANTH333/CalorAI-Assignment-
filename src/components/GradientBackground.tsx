import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { colors } from '../theme';

/**
 * Full-screen animated gradient background. A static dark vertical gradient is
 * layered with two slowly-drifting green "glow" blobs to give the subtle living
 * motion called for in the brief's bonus list. All motion runs on the UI thread
 * (Reanimated worklets) so it stays at 60fps and never blocks the JS thread.
 */
export default function GradientBackground({ children }: { children?: React.ReactNode }) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withRepeat(
      withTiming(1, { duration: 9000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [t]);

  const blobA = useAnimatedStyle(() => ({
    transform: [
      { translateX: -40 + t.value * 80 },
      { translateY: -30 + t.value * 60 },
      { scale: 1 + t.value * 0.15 },
    ],
  }));

  const blobB = useAnimatedStyle(() => ({
    transform: [
      { translateX: 50 - t.value * 90 },
      { translateY: 40 - t.value * 50 },
      { scale: 1.1 - t.value * 0.15 },
    ],
  }));

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[colors.bgTop, colors.bgMid, colors.bgBottom]}
        locations={[0, 0.55, 1]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Animated.View style={[styles.blob, styles.blobTop, blobA]} pointerEvents="none" />
      <Animated.View style={[styles.blob, styles.blobBottom, blobB]} pointerEvents="none" />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bgTop,
    overflow: 'hidden',
  },
  blob: {
    position: 'absolute',
    width: 360,
    height: 360,
    borderRadius: 180,
    backgroundColor: colors.bgGlow,
    opacity: 0.55,
  },
  blobTop: {
    top: -120,
    right: -100,
  },
  blobBottom: {
    bottom: -140,
    left: -120,
    backgroundColor: colors.accentDark,
    opacity: 0.18,
  },
});
