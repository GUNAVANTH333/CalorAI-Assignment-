import { Image } from 'expo-image';
import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Food, SwipeDirection } from '../types';
import { colors, radius, shadow, spacing } from '../theme';
import SwipeCard, { SwipeCardHandle } from './SwipeCard';

export interface SwipeDeckHandle {
  swipe: (direction: SwipeDirection) => void;
}

interface SwipeDeckProps {
  deck: Food[];
  currentIndex: number;
  onSwipe: (direction: SwipeDirection) => void;
  onCrossThreshold?: () => void;
}

/**
 * Renders the card stack: the interactive top card plus a static, scaled-down
 * preview of the next card behind it. Delegates programmatic swipes (from the
 * action buttons) to the top card via an imperative handle.
 */
const SwipeDeck = forwardRef<SwipeDeckHandle, SwipeDeckProps>(
  ({ deck, currentIndex, onSwipe, onCrossThreshold }, ref) => {
    const topRef = useRef<SwipeCardHandle>(null);

    useImperativeHandle(ref, () => ({
      swipe: (direction) => topRef.current?.swipe(direction),
    }));

    const current = deck[currentIndex];
    const next = deck[currentIndex + 1];

    return (
      <View style={styles.area}>
        {/* Behind: static preview of the next card */}
        {next && <StaticPreview key={`preview-${next.id}`} food={next} />}

        {/* Front: interactive card (keyed so it remounts per food) */}
        {current && (
          <SwipeCard
            key={`card-${current.id}`}
            ref={topRef}
            food={current}
            onSwipe={onSwipe}
            onCrossThreshold={onCrossThreshold}
          />
        )}
      </View>
    );
  },
);

SwipeDeck.displayName = 'SwipeDeck';
export default SwipeDeck;

/** Non-interactive, dimmed + scaled card peeking behind the top card. */
function StaticPreview({ food }: { food: Food }) {
  return (
    <View style={[styles.card, styles.preview, shadow(8)]} pointerEvents="none">
      <View style={styles.content}>
        <View style={styles.thumbWrap}>
          <Image
            source={{ uri: food.image }}
            style={styles.thumb}
            contentFit="cover"
            cachePolicy="memory-disk"
          />
        </View>
        <Text style={styles.name}>{food.name}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  area: {
    flex: 1,
    width: '100%',
  },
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
  preview: {
    transform: [{ scale: 0.94 }, { translateY: 14 }],
    opacity: 0.6,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
  },
  thumbWrap: {
    width: 92,
    height: 92,
    borderRadius: 46,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  thumb: { width: '100%', height: '100%' },
  name: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
  },
});
