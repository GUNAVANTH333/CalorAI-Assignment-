import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import GlassCard from '../components/GlassCard';
import GradientBackground from '../components/GradientBackground';
import { useTasteProfile } from '../state/TasteProfileContext';
import { colors, radius, shadow, spacing } from '../theme';

export default function IntroScreen() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { reset } = useTasteProfile();

  const onStart = () => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    reset();
    navigation.navigate('Swipe');
  };

  return (
    <GradientBackground>
      <View style={[styles.container, { paddingTop: insets.top + spacing.sm }]}>
        {/* Header */}
        <Animated.View entering={FadeIn.duration(500)} style={styles.header}>
          <Pressable
            onPress={() => navigation.canGoBack() && navigation.goBack()}
            hitSlop={12}
            style={styles.backBtn}
          >
            <Ionicons name="chevron-back" size={24} color={colors.text} />
          </Pressable>
          <Text style={styles.headerTitle}>Design Your Food Plan</Text>
        </Animated.View>

        {/* Hero card */}
        <View style={styles.body}>
          <Animated.View
            entering={FadeInDown.delay(120).duration(600).springify().damping(16)}
            style={styles.cardWrap}
          >
            <GlassCard borderRadius={radius.xl} style={styles.card}>
              <View style={styles.cardInner}>
                <Animated.Text entering={FadeIn.delay(360).duration(500)} style={styles.emoji}>
                  😋
                </Animated.Text>
                <Animated.Text
                  entering={FadeInDown.delay(420).duration(500)}
                  style={styles.cardTitle}
                >
                  Build Your Taste Profile
                </Animated.Text>
                <Animated.Text
                  entering={FadeInDown.delay(500).duration(500)}
                  style={styles.cardSubtitle}
                >
                  Swipe right on foods you love, left on foods you don't.
                </Animated.Text>
                <Animated.Text
                  entering={FadeInDown.delay(580).duration(500)}
                  style={styles.cardHelper}
                >
                  This helps us recommend meals you'll love eating.
                </Animated.Text>

                <Animated.View
                  entering={FadeInDown.delay(680).duration(500).springify().damping(14)}
                  style={styles.ctaWrap}
                >
                  <Pressable
                    onPress={onStart}
                    style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
                  >
                    <Text style={styles.ctaText}>Start Swiping</Text>
                  </Pressable>
                  <Text style={styles.ctaCaption}>Takes about 2 minutes.</Text>
                </Animated.View>
              </View>
            </GlassCard>
          </Animated.View>
        </View>
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.xl,
  },
  header: {
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  backBtn: {
    width: 32,
    height: 32,
    justifyContent: 'center',
  },
  headerTitle: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  body: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: spacing.xxl,
  },
  cardWrap: {
    width: '100%',
  },
  card: {
    width: '100%',
  },
  cardInner: {
    alignItems: 'center',
    paddingVertical: spacing.xxl + spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  emoji: {
    fontSize: 56,
    marginBottom: spacing.xl,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  cardSubtitle: {
    color: colors.textMuted,
    fontSize: 16,
    lineHeight: 23,
    textAlign: 'center',
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.sm,
  },
  cardHelper: {
    color: colors.textFaint,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginBottom: spacing.xxl,
    paddingHorizontal: spacing.sm,
  },
  ctaWrap: {
    alignItems: 'center',
    width: '100%',
  },
  cta: {
    backgroundColor: colors.accent,
    paddingVertical: 15,
    paddingHorizontal: spacing.xxl,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 200,
    ...shadow(8),
  },
  ctaPressed: {
    backgroundColor: colors.accentDark,
    transform: [{ scale: 0.98 }],
  },
  ctaText: {
    color: '#06251A',
    fontSize: 16,
    fontWeight: '800',
  },
  ctaCaption: {
    color: colors.textFaint,
    fontSize: 12,
    marginTop: spacing.md,
  },
});
