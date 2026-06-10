import { Platform } from 'react-native';

/**
 * Dark theme tokens for CalorAI. The palette is intentionally near-black with a
 * subtle green undertone, a vivid green accent, and the four action-button hues
 * pulled from the Figma (red dislike, gray unsure, blue super, green like).
 */
export const colors = {
  // Backgrounds (gradient stops, darkest -> slightly lifted)
  bgTop: '#0B0F0D',
  bgMid: '#0E1512',
  bgBottom: '#0A1A12',
  bgGlow: '#103223', // faint green radial glow used in the gradient

  // Surfaces
  card: '#15181B',
  cardElevated: '#1B1F24',

  // Text
  text: '#FFFFFF',
  textMuted: '#9BA1A6',
  textFaint: '#6B7177',

  // Accent (green)
  accent: '#34D27B',
  accentDark: '#27A862',
  accentSoft: 'rgba(52, 210, 123, 0.16)',

  // Action button hues
  dislike: '#FF4D4F',
  unsure: '#8A9099',
  super: '#3D7BFF',
  like: '#34D27B',

  // Overlay pills
  overlayNo: '#FF6B6B',
  overlayYes: '#34D27B',
  overlaySuperA: '#3D7BFF',
  overlaySuperB: '#9B6BFF',
  overlayUnsure: '#E6E6E6',

  // Glass
  glassBorder: 'rgba(255, 255, 255, 0.14)',
  glassOverlay: 'rgba(255, 255, 255, 0.06)',
  glassFallback: 'rgba(24, 28, 32, 0.72)', // Android fallback fill
  glassTabFallback: 'rgba(16, 20, 24, 0.92)',

  // Misc
  divider: 'rgba(255, 255, 255, 0.07)',
  check: '#3D7BFF',
  black: '#000000',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 12,
  md: 16,
  lg: 24,
  xl: 28,
  pill: 999,
} as const;

export const fontSize = {
  caption: 12,
  body: 14,
  subtitle: 16,
  title: 20,
  heading: 26,
  display: 30,
} as const;

/** Cross-platform soft shadow used for cards & buttons. */
export function shadow(elevation = 8) {
  return Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: elevation / 2 },
      shadowOpacity: 0.35,
      shadowRadius: elevation,
    },
    android: {
      elevation,
    },
    default: {},
  });
}
