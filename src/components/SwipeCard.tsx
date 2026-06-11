import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { forwardRef, useImperativeHandle } from 'react';
import { Dimensions, Platform, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Food, SwipeDirection } from '../types';
import { colors, radius, shadow, spacing } from '../theme';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const H_THRESHOLD = SCREEN_W * 0.26;
const V_THRESHOLD = 130;
const OFF_X = SCREEN_W * 1.5;
const OFF_Y = SCREEN_H * 1.1;

export interface SwipeCardHandle {
  /** Programmatically fling the card in a direction (used by action buttons). */
  swipe: (direction: SwipeDirection) => void;
}

interface SwipeCardProps {
  food: Food;
  /** Called once the card has flown off-screen in a committed direction. */
  onSwipe: (direction: SwipeDirection) => void;
  /** Light haptic tick while crossing a commit threshold. */
  onCrossThreshold?: () => void;
}

const SPRING = { damping: 18, stiffness: 180, mass: 0.6 };

const SwipeCard = forwardRef<SwipeCardHandle, SwipeCardProps>(
  ({ food, onSwipe, onCrossThreshold }, ref) => {
    const tx = useSharedValue(0);
    const ty = useSharedValue(0);
    const armed = useSharedValue(1); // 1 = can be dragged
    const crossed = useSharedValue(0); // de-dupes haptic ticks

    const flyOff = (direction: SwipeDirection) => {
      'worklet';
      const finish = () => {
        runOnJS(onSwipe)(direction);
      };
      armed.value = 0;
      switch (direction) {
        case 'like':
          tx.value = withTiming(OFF_X, { duration: 280 }, finish);
          ty.value = withTiming(ty.value + 40, { duration: 280 });
          break;
        case 'dislike':
          tx.value = withTiming(-OFF_X, { duration: 280 }, finish);
          ty.value = withTiming(ty.value + 40, { duration: 280 });
          break;
        case 'super':
          ty.value = withTiming(-OFF_Y, { duration: 320 }, finish);
          break;
        case 'unsure':
          ty.value = withTiming(OFF_Y, { duration: 320 }, finish);
          break;
      }
    };

    useImperativeHandle(ref, () => ({
      swipe: (direction: SwipeDirection) => {
        flyOff(direction);
      },
    }));

    const maybeTick = (active: boolean) => {
      'worklet';
      if (active && crossed.value === 0) {
        crossed.value = 1;
        if (onCrossThreshold) runOnJS(onCrossThreshold)();
      } else if (!active && crossed.value === 1) {
        crossed.value = 0;
      }
    };

    const pan = Gesture.Pan()
      .onUpdate((e) => {
        if (armed.value === 0) return;
        tx.value = e.translationX;
        ty.value = e.translationY;
        const past =
          Math.abs(e.translationX) > H_THRESHOLD || Math.abs(e.translationY) > V_THRESHOLD;
        maybeTick(past);
      })
      .onEnd((e) => {
        if (armed.value === 0) return;
        const horizontalDominant = Math.abs(e.translationX) > Math.abs(e.translationY);
        crossed.value = 0;

        if (!horizontalDominant && e.translationY < -V_THRESHOLD) {
          flyOff('super');
        } else if (!horizontalDominant && e.translationY > V_THRESHOLD) {
          flyOff('unsure');
        } else if (e.translationX > H_THRESHOLD) {
          flyOff('like');
        } else if (e.translationX < -H_THRESHOLD) {
          flyOff('dislike');
        } else {
          tx.value = withSpring(0, SPRING);
          ty.value = withSpring(0, SPRING);
        }
      });

    const cardStyle = useAnimatedStyle(() => {
      const rotate = interpolate(
        tx.value,
        [-SCREEN_W / 2, 0, SCREEN_W / 2],
        [-10, 0, 10],
        Extrapolation.CLAMP,
      );
      return {
        transform: [
          { translateX: tx.value },
          { translateY: ty.value },
          { rotate: `${rotate}deg` },
        ],
      };
    });

    // --- Overlay opacities (axis-gated so only one shows at a time) ---
    const yesStyle = useAnimatedStyle(() => {
      const horizontal = Math.abs(tx.value) > Math.abs(ty.value);
      const o = horizontal
        ? interpolate(tx.value, [0, H_THRESHOLD], [0, 1], Extrapolation.CLAMP)
        : 0;
      return { opacity: o };
    });
    const noStyle = useAnimatedStyle(() => {
      const horizontal = Math.abs(tx.value) > Math.abs(ty.value);
      const o = horizontal
        ? interpolate(tx.value, [0, -H_THRESHOLD], [0, 1], Extrapolation.CLAMP)
        : 0;
      return { opacity: o };
    });
    const superStyle = useAnimatedStyle(() => {
      const vertical = Math.abs(ty.value) >= Math.abs(tx.value);
      const o = vertical
        ? interpolate(ty.value, [0, -V_THRESHOLD], [0, 1], Extrapolation.CLAMP)
        : 0;
      return { opacity: o };
    });
    const unsureStyle = useAnimatedStyle(() => {
      const vertical = Math.abs(ty.value) >= Math.abs(tx.value);
      const o = vertical
        ? interpolate(ty.value, [0, V_THRESHOLD], [0, 1], Extrapolation.CLAMP)
        : 0;
      return { opacity: o };
    });

    return (
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.card, shadow(16), cardStyle]}>
          {/* Overlays */}
          <Animated.View style={[styles.overlay, styles.overlayTL, noStyle]} pointerEvents="none">
            <View style={[styles.pill, styles.pillNo]}>
              <Text style={styles.pillTextDark}>No</Text>
            </View>
          </Animated.View>
          <Animated.View style={[styles.overlay, styles.overlayTR, yesStyle]} pointerEvents="none">
            <View style={[styles.pill, styles.pillYes]}>
              <Text style={styles.pillTextDark}>Yes</Text>
            </View>
          </Animated.View>
          <Animated.View
            style={[styles.overlay, styles.overlayTop, superStyle]}
            pointerEvents="none"
          >
            <LinearGradient
              colors={[colors.overlaySuperA, colors.overlaySuperB]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.pill, styles.pillSuper]}
            >
              <Text style={styles.pillTextLight}>Superlike 🌟</Text>
            </LinearGradient>
          </Animated.View>
          <Animated.View
            style={[styles.overlay, styles.overlayBottom, unsureStyle]}
            pointerEvents="none"
          >
            <View style={[styles.pill, styles.pillUnsure]}>
              <Text style={styles.pillTextDark}>Unsure</Text>
            </View>
          </Animated.View>

          {/* Content */}
          <View style={styles.content}>
            <View style={styles.thumbWrap}>
              <Image
                source={{ uri: food.image }}
                style={styles.thumb}
                contentFit="cover"
                transition={200}
                cachePolicy="memory-disk"
              />
            </View>
            <Text style={styles.name}>{food.name}</Text>
            <View style={styles.tagRow}>
              {food.tags.slice(0, 3).map((tag) => (
                <View key={tag} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          </View>
        </Animated.View>
      </GestureDetector>
    );
  },
);

SwipeCard.displayName = 'SwipeCard';
export default SwipeCard;

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.10)',
    overflow: 'hidden',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.lg,
  },
  thumbWrap: {
    width: 92,
    height: 92,
    borderRadius: 46,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.12)',
    ...shadow(6),
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  name: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  tag: {
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.10)',
  },
  tagText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '500',
  },
  // Overlays
  overlay: {
    position: 'absolute',
    zIndex: 10,
  },
  overlayTL: { top: spacing.xl, left: spacing.xl, transform: [{ rotate: '-14deg' }] },
  overlayTR: { top: spacing.xl, right: spacing.xl, transform: [{ rotate: '14deg' }] },
  overlayTop: { top: spacing.xl, alignSelf: 'center', left: 0, right: 0, alignItems: 'center' },
  overlayBottom: {
    bottom: spacing.xxl,
    alignSelf: 'center',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  pill: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    ...(Platform.OS === 'ios'
      ? { shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 3 } }
      : { elevation: 6 }),
  },
  pillNo: { backgroundColor: colors.overlayNo },
  pillYes: { backgroundColor: colors.overlayYes },
  pillSuper: {},
  pillUnsure: { backgroundColor: colors.overlayUnsure },
  pillTextDark: { color: '#1A1A1A', fontSize: 18, fontWeight: '800' },
  pillTextLight: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
});
