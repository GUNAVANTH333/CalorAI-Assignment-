import { Food } from '../types';

/**
 * Lifestyle & Goals shown on the Results screen. These are NOT derivable from
 * food swipes alone, so they're realistic static content matching the Figma
 * (documented as a mock in the README).
 */
export const LIFESTYLE_GOALS = ['Active', 'Gym-Goer', 'Walks a lot', 'PCOS & GI Diet'];

/** Default favorite cuisines used when swipes don't reveal a strong signal. */
const MOCK_CUISINES = ['Italian', 'Indian', 'Mexican', 'Lebanese'];

// Map food tags to a cuisine so we can lightly derive cuisines from likes.
const TAG_TO_CUISINE: Record<string, string> = {
  italian: 'Italian',
  japanese: 'Japanese',
  mexican: 'Mexican',
};

/**
 * Lightly derive favorite cuisines from liked foods' tags; pad with the mock
 * set so the card always shows a full, realistic list (per the design).
 */
export function deriveFavoriteCuisines(loved: Food[]): string[] {
  const found = new Set<string>();
  for (const food of loved) {
    for (const tag of food.tags) {
      const cuisine = TAG_TO_CUISINE[tag];
      if (cuisine) found.add(cuisine);
    }
  }
  const result = [...found];
  for (const c of MOCK_CUISINES) {
    if (result.length >= 4) break;
    if (!result.includes(c)) result.push(c);
  }
  return result.slice(0, 4);
}
