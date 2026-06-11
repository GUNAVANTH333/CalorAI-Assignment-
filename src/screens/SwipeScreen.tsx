import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import React, { useRef } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ActionButton from '../components/ActionButton';
import GradientBackground from '../components/GradientBackground';
import ProgressBar from '../components/ProgressBar';
import SwipeDeck, { SwipeDeckHandle } from '../components/SwipeDeck';
import { useTasteProfile } from '../state/TasteProfileContext';
import { SwipeDirection } from '../types';
import { colors, radius, shadow, spacing } from '../theme';

const TAB_BAR_SPACE = 110; // leaves room for the floating glass tab bar

export default function SwipeScreen() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { deck, currentIndex, isComplete, swipes, recordSwipe, undo, reset } = useTasteProfile();
  const deckRef = useRef<SwipeDeckHandle>(null);

  const haptic = (style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) => {
    if (Platform.OS !== 'web') Haptics.impactAsync(style);
  };

  const handleSwipe = (direction: SwipeDirection) => {
    recordSwipe(direction);
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(
        direction === 'dislike'
          ? Haptics.NotificationFeedbackType.Warning
          : Haptics.NotificationFeedbackType.Success,
      );
    }
  };

  const handleButton = (direction: SwipeDirection) => {
    haptic(Haptics.ImpactFeedbackStyle.Medium);
    deckRef.current?.swipe(direction);
  };

  const handleUndo = () => {
    if (swipes.length === 0) return;
    haptic(Haptics.ImpactFeedbackStyle.Rigid);
    undo();
  };

  const progress = deck.length === 0 ? 0 : currentIndex / deck.length;

  return (
    <GradientBackground>
      <View style={[styles.container, { paddingTop: insets.top + spacing.sm }]}>
        {/* Top bar: progress + counter + undo */}
        <View style={styles.topBar}>
          <View style={styles.progressWrap}>
            <ProgressBar progress={progress} />
          </View>
          <Pressable
            onPress={handleUndo}
            disabled={swipes.length === 0}
            hitSlop={10}
            style={[styles.undoBtn, swipes.length === 0 && styles.undoDisabled]}
          >
            <Ionicons name="arrow-undo" size={18} color={colors.text} />
          </Pressable>
        </View>
        <Text style={styles.counter}>
          {Math.min(currentIndex + (isComplete ? 0 : 1), deck.length)} / {deck.length}
        </Text>

        {isComplete ? (
          <CompletionState
            onResults={() => navigation.navigate('Results')}
            onRestart={() => {
              haptic();
              reset();
            }}
          />
        ) : (
          <>
            {/* Deck */}
            <View style={styles.deckArea}>
              <SwipeDeck
                ref={deckRef}
                deck={deck}
                currentIndex={currentIndex}
                onSwipe={handleSwipe}
                onCrossThreshold={() => haptic(Haptics.ImpactFeedbackStyle.Soft)}
              />
            </View>

            {/* Action buttons */}
            <View style={[styles.actions, { paddingBottom: TAB_BAR_SPACE }]}>
              <ActionButton direction="dislike" onPress={() => handleButton('dislike')} />
              <ActionButton direction="unsure" onPress={() => handleButton('unsure')} />
              <ActionButton direction="super" onPress={() => handleButton('super')} />
              <ActionButton direction="like" onPress={() => handleButton('like')} />
            </View>
          </>
        )}
      </View>
    </GradientBackground>
  );
}

function CompletionState({
  onResults,
  onRestart,
}: {
  onResults: () => void;
  onRestart: () => void;
}) {
  return (
    <Animated.View entering={FadeIn.duration(400)} style={styles.completion}>
      <Animated.Text entering={FadeInDown.delay(80)} style={styles.completionEmoji}>
        🎉
      </Animated.Text>
      <Animated.Text entering={FadeInDown.delay(160)} style={styles.completionTitle}>
        All done!
      </Animated.Text>
      <Animated.Text entering={FadeInDown.delay(240)} style={styles.completionSubtitle}>
        We've learned your taste. Let's build your profile.
      </Animated.Text>
      <Animated.View entering={FadeInDown.delay(340)} style={styles.completionButtons}>
        <Pressable
          onPress={onResults}
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.primaryBtnPressed]}
        >
          <Text style={styles.primaryBtnText}>See your taste profile</Text>
        </Pressable>
        <Pressable onPress={onRestart} hitSlop={8} style={styles.secondaryBtn}>
          <Text style={styles.secondaryBtnText}>Start over</Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.xl,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  progressWrap: {
    flex: 1,
  },
  undoBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.glassBorder,
  },
  undoDisabled: {
    opacity: 0.35,
  },
  counter: {
    color: colors.textFaint,
    fontSize: 13,
    fontWeight: '600',
    marginTop: spacing.sm,
    alignSelf: 'center',
  },
  deckArea: {
    flex: 1,
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'flex-start',
  },
  // Completion
  completion: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: TAB_BAR_SPACE,
    paddingHorizontal: spacing.lg,
  },
  completionEmoji: {
    fontSize: 64,
    marginBottom: spacing.lg,
  },
  completionTitle: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '800',
    marginBottom: spacing.md,
  },
  completionSubtitle: {
    color: colors.textMuted,
    fontSize: 16,
    lineHeight: 23,
    textAlign: 'center',
    marginBottom: spacing.xxl,
  },
  completionButtons: {
    width: '100%',
    alignItems: 'center',
    gap: spacing.lg,
  },
  primaryBtn: {
    backgroundColor: colors.accent,
    paddingVertical: 15,
    paddingHorizontal: spacing.xxl,
    borderRadius: radius.pill,
    minWidth: 240,
    alignItems: 'center',
    ...shadow(8),
  },
  primaryBtnPressed: {
    backgroundColor: colors.accentDark,
    transform: [{ scale: 0.98 }],
  },
  primaryBtnText: {
    color: '#06251A',
    fontSize: 16,
    fontWeight: '800',
  },
  secondaryBtn: {
    paddingVertical: spacing.sm,
  },
  secondaryBtnText: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '600',
  },
});
