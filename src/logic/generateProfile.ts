import { Food, FoodCategory, Highlight, ProfileResult, SwipeRecord } from '../types';

const CATEGORY_HIGHLIGHT: Record<FoodCategory, Highlight> = {
  protein: { emoji: '🥩', label: 'Carnivore' },
  vegetable: { emoji: '🥗', label: 'Veggie-Lover' },
  carb: { emoji: '🍞', label: 'Carb-Lover' },
  other: { emoji: '🍽️', label: 'Foodie' },
};

// Tag-based highlights take priority when a strong signal is present.
const TAG_HIGHLIGHT: { tag: string; highlight: Highlight }[] = [
  { tag: 'fruit', highlight: { emoji: '🍇', label: 'Fruit-Lover' } },
  { tag: 'fish', highlight: { emoji: '🐟', label: 'Pescatarian' } },
  { tag: 'seafood', highlight: { emoji: '🦐', label: 'Seafood Fan' } },
  { tag: 'vegan', highlight: { emoji: '🌱', label: 'Plant-Based' } },
  { tag: 'plant-based', highlight: { emoji: '🌱', label: 'Plant-Based' } },
  { tag: 'comfort', highlight: { emoji: '🍕', label: 'Comfort-Seeker' } },
  { tag: 'indulgent', highlight: { emoji: '😋', label: 'Indulger' } },
  { tag: 'healthy', highlight: { emoji: '🥦', label: 'Health-Focused' } },
  { tag: 'breakfast', highlight: { emoji: '🍳', label: 'Breakfast Person' } },
  { tag: 'italian', highlight: { emoji: '🇮🇹', label: 'Italian Food' } },
  { tag: 'japanese', highlight: { emoji: '🍣', label: 'Japan-Phile' } },
  { tag: 'mexican', highlight: { emoji: '🌮', label: 'Spice-Lover' } },
];

function tally<T extends string>(items: T[]): Map<T, number> {
  const map = new Map<T, number>();
  for (const item of items) map.set(item, (map.get(item) ?? 0) + 1);
  return map;
}

function topN<T>(map: Map<T, number>, n: number): T[] {
  return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k]) => k);
}

/**
 * Derive a taste profile from the user's swipes. "loved" = liked + super-liked.
 * Key highlights are computed from the dominant liked category and the strongest
 * liked tags, deduped, and padded to three so the Results "Key Highlights" card
 * always has three columns to render.
 */
export function generateProfile(swipes: SwipeRecord[]): ProfileResult {
  const loved: Food[] = [];
  const hated: Food[] = [];
  const unsure: Food[] = [];
  let likedCount = 0;
  let dislikedCount = 0;
  let superCount = 0;
  let unsureCount = 0;

  for (const { food, direction } of swipes) {
    switch (direction) {
      case 'like':
        loved.push(food);
        likedCount += 1;
        break;
      case 'super':
        loved.push(food);
        superCount += 1;
        break;
      case 'dislike':
        hated.push(food);
        dislikedCount += 1;
        break;
      case 'unsure':
        unsure.push(food);
        unsureCount += 1;
        break;
    }
  }

  const highlights = buildHighlights(loved);

  return {
    loved,
    hated,
    unsure,
    likedCount,
    dislikedCount,
    superCount,
    unsureCount,
    highlights,
  };
}

function buildHighlights(loved: Food[]): Highlight[] {
  const result: Highlight[] = [];
  const seen = new Set<string>();

  const push = (h: Highlight) => {
    if (!seen.has(h.label)) {
      seen.add(h.label);
      result.push(h);
    }
  };

  if (loved.length > 0) {
    // 1) Dominant liked category.
    const categories = tally(loved.map((f) => f.category));
    const [topCategory] = topN(categories, 1);
    if (topCategory) push(CATEGORY_HIGHLIGHT[topCategory]);

    // 2) Strongest matching tags.
    const tagCounts = tally(loved.flatMap((f) => f.tags));
    const rankedTags = topN(tagCounts, tagCounts.size);
    for (const tag of rankedTags) {
      const match = TAG_HIGHLIGHT.find((t) => t.tag === tag);
      if (match) push(match.highlight);
      if (result.length >= 3) break;
    }
  }

  // Pad to exactly three so the card layout is stable.
  const FALLBACKS: Highlight[] = [
    { emoji: '🍴', label: 'Explorer' },
    { emoji: '⭐', label: 'Curious Eater' },
    { emoji: '🌿', label: 'Balanced' },
  ];
  for (const f of FALLBACKS) {
    if (result.length >= 3) break;
    push(f);
  }

  return result.slice(0, 3);
}
