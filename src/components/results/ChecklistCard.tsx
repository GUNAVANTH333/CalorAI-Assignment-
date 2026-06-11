import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import GlassCard from '../GlassCard';
import { colors, radius, spacing } from '../../theme';

interface ChecklistCardProps {
  emoji: string;
  title: string;
  subtitle?: string;
  items: string[];
  checkColor?: string;
  emptyText?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Glass card with an emoji+title header and a list of checked rows.
 * Used for Lifestyle & Goals, Foods You Love / Hate, and Favorite Cuisines.
 */
export default function ChecklistCard({
  emoji,
  title,
  subtitle,
  items,
  checkColor = colors.check,
  emptyText = 'Nothing here yet.',
  style,
}: ChecklistCardProps) {
  return (
    <GlassCard borderRadius={radius.lg} style={style}>
      <View style={styles.inner}>
        <View style={styles.header}>
          <Text style={styles.title}>
            {emoji} {title}
          </Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>

        {items.length === 0 ? (
          <Text style={styles.empty}>{emptyText}</Text>
        ) : (
          items.map((item, i) => (
            <View key={`${item}-${i}`} style={[styles.row, i === items.length - 1 && styles.rowLast]}>
              <View style={[styles.check, { backgroundColor: checkColor }]}>
                <Ionicons name="checkmark" size={14} color="#FFFFFF" />
              </View>
              <Text style={styles.rowText}>{item}</Text>
            </View>
          ))
        )}
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  inner: {
    padding: spacing.xl,
  },
  header: {
    marginBottom: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textFaint,
    fontSize: 13,
    marginTop: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.divider,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  check: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '500',
    flexShrink: 1,
  },
  empty: {
    color: colors.textFaint,
    fontSize: 14,
    paddingVertical: spacing.lg,
    fontStyle: 'italic',
  },
});
