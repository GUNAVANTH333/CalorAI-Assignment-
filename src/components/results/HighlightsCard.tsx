import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import GlassCard from '../GlassCard';
import { colors, radius, spacing } from '../../theme';

export interface HighlightColumn {
  emoji: string;
  label: string;
}

/**
 * Glass card showing three emoji+label columns separated by vertical dividers.
 * Used for the "Key Highlights" traits page and the swipe-stats page.
 */
export default function HighlightsCard({
  columns,
  style,
}: {
  columns: HighlightColumn[];
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <GlassCard borderRadius={radius.lg} style={style}>
      <View style={styles.inner}>
        {columns.map((col, i) => (
          <React.Fragment key={`${col.label}-${i}`}>
            {i > 0 && <View style={styles.divider} />}
            <View style={styles.col}>
              <Text style={styles.emoji}>{col.emoji}</Text>
              <Text style={styles.label} numberOfLines={2}>
                {col.label}
              </Text>
            </View>
          </React.Fragment>
        ))}
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  col: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    alignSelf: 'stretch',
    marginVertical: spacing.sm,
    backgroundColor: colors.divider,
  },
  emoji: {
    fontSize: 30,
  },
  label: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
});
