import { Ionicons } from '@expo/vector-icons';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, shadow, spacing } from '../theme';

const ICONS: Record<string, { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap }> = {
  Home: { active: 'home', inactive: 'home-outline' },
  Swipe: { active: 'restaurant', inactive: 'restaurant-outline' },
  Results: { active: 'sparkles', inactive: 'sparkles-outline' },
};

/**
 * Glass / blur-style bottom navigation bar.
 * iOS renders a real BlurView; Android falls back to a near-opaque solid bar so
 * it always reads as a crisp surface rather than an empty/transparent strip.
 */
export default function GlassTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  const Bar = Platform.OS === 'ios' ? BlurView : View;
  const barProps =
    Platform.OS === 'ios' ? { intensity: 40, tint: 'dark' as const } : {};

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}
    >
      <View style={[styles.shadowWrap, shadow(14)]}>
        <Bar {...barProps} style={[styles.bar, Platform.OS !== 'ios' && styles.barAndroid]}>
          {state.routes.map((route, index) => {
            const { options } = descriptors[route.key];
            const label = (options.tabBarLabel ?? options.title ?? route.name) as string;
            const isFocused = state.index === index;
            const icon = ICONS[route.name] ?? ICONS.Home;

            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };

            return (
              <Pressable
                key={route.key}
                accessibilityRole="button"
                accessibilityState={isFocused ? { selected: true } : {}}
                accessibilityLabel={label}
                onPress={onPress}
                style={styles.tab}
                hitSlop={8}
              >
                <Ionicons
                  name={isFocused ? icon.active : icon.inactive}
                  size={22}
                  color={isFocused ? colors.accent : colors.textFaint}
                />
                <Text style={[styles.label, isFocused && styles.labelActive]}>{label}</Text>
              </Pressable>
            );
          })}
        </Bar>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.xl,
  },
  shadowWrap: {
    borderRadius: radius.xl,
  },
  bar: {
    flexDirection: 'row',
    borderRadius: radius.xl,
    overflow: 'hidden',
    paddingVertical: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.glassBorder,
  },
  barAndroid: {
    backgroundColor: colors.glassTabFallback,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textFaint,
  },
  labelActive: {
    color: colors.accent,
  },
});
