import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import GradientBackground from '../components/GradientBackground';
import Carousel from '../components/results/Carousel';
import ChecklistCard from '../components/results/ChecklistCard';
import HighlightsCard from '../components/results/HighlightsCard';
import { deriveFavoriteCuisines, LIFESTYLE_GOALS } from '../logic/resultsContent';
import { useTasteProfile } from '../state/TasteProfileContext';
import { colors, radius, shadow, spacing } from '../theme';

const TAB_BAR_SPACE = 120;

export default function ResultsScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { profile, swipes } = useTasteProfile();

  const hasData = swipes.length > 0;

  if (!hasData) {
    return (
      <GradientBackground>
        <View style={[styles.empty, { paddingTop: insets.top }]}>
          <Text style={styles.emptyEmoji}>🍽️</Text>
          <Text style={styles.emptyTitle}>No taste profile yet</Text>
          <Text style={styles.emptyText}>
            Swipe through some foods and we'll build your personalized taste profile here.
          </Text>
          <Pressable
            onPress={() => navigation.navigate('Swipe')}
            style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
          >
            <Text style={styles.ctaText}>Start Swiping</Text>
          </Pressable>
        </View>
      </GradientBackground>
    );
  }

  const lovedNames = profile.loved.map((f) => f.name);
  const hatedNames = profile.hated.map((f) => f.name);
  const unsureNames = profile.unsure.map((f) => f.name);
  const cuisines = deriveFavoriteCuisines(profile.loved);

  const statsColumns = [
    { emoji: '💚', label: `${profile.likedCount + profile.superCount} Loved` },
    { emoji: '🙅', label: `${profile.dislikedCount} Passed` },
    { emoji: '⭐', label: `${profile.superCount} Super` },
  ];

  return (
    <GradientBackground>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + spacing.lg, paddingBottom: TAB_BAR_SPACE },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View entering={FadeInDown.duration(450)}>
          <Text style={styles.title}>Your Taste Profile</Text>
          <Text style={styles.subtitle}>
            Tailored to your unique needs. We'll use this for recommendations and meal plans.
          </Text>
        </Animated.View>

        {/* Key Highlights */}
        <Animated.View entering={FadeInDown.delay(100).duration(450)} style={styles.section}>
          <Text style={styles.sectionLabel}>Key Highlights</Text>
          <Carousel>
            <HighlightsCard columns={profile.highlights} />
            <HighlightsCard columns={statsColumns} />
          </Carousel>
        </Animated.View>

        {/* Lifestyle & Goals (mock) */}
        <Animated.View entering={FadeInDown.delay(180).duration(450)} style={styles.section}>
          <ChecklistCard
            emoji="🔥"
            title="Lifestyle & Goals"
            subtitle="We'll use this to tailor our advice & meal plan"
            items={LIFESTYLE_GOALS}
            checkColor={colors.accent}
          />
        </Animated.View>

        {/* Paged: Foods You Love / Hate / Cuisines / Still Deciding */}
        <Animated.View entering={FadeInDown.delay(260).duration(450)} style={styles.section}>
          <Carousel>
            <ChecklistCard
              emoji="❤️"
              title="Foods You Love"
              subtitle="We'll recommend these"
              items={lovedNames}
              emptyText="You didn't love anything — try again!"
            />
            <ChecklistCard
              emoji="🙅"
              title="Foods You Hate"
              subtitle="These will never be on the menu"
              items={hatedNames}
              emptyText="You liked everything! 🎉"
            />
            <ChecklistCard
              emoji="👨‍🍳"
              title="Your Favorite Cuisines"
              subtitle="Flavors you love, all in one place"
              items={cuisines}
            />
            <ChecklistCard
              emoji="🤔"
              title="Still Deciding"
              subtitle="Foods you weren't sure about"
              items={unsureNames}
              emptyText="No maybes — you knew exactly what you liked!"
            />
          </Carousel>
        </Animated.View>
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.xl,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: spacing.sm,
  },
  section: {
    marginTop: spacing.xxl,
  },
  sectionLabel: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  // Empty state
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xxl,
    paddingBottom: TAB_BAR_SPACE,
  },
  emptyEmoji: {
    fontSize: 60,
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
    marginBottom: spacing.md,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: spacing.xxl,
  },
  cta: {
    backgroundColor: colors.accent,
    paddingVertical: 14,
    paddingHorizontal: spacing.xxl,
    borderRadius: radius.pill,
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
});
