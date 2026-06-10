export type FoodCategory = 'protein' | 'carb' | 'vegetable' | 'other';

export interface Food {
  id: number;
  name: string;
  image: string;
  category: FoodCategory;
  tags: string[];
}

export interface Cuisine {
  id: number;
  name: string;
  emoji: string;
  description: string;
}

/** A swipe direction maps 1:1 to the four action buttons. */
export type SwipeDirection = 'like' | 'dislike' | 'super' | 'unsure';

export interface SwipeRecord {
  food: Food;
  direction: SwipeDirection;
}

export interface Highlight {
  emoji: string;
  label: string;
}

export interface ProfileResult {
  /** Foods swiped right / super-liked. */
  loved: Food[];
  /** Foods swiped left. */
  hated: Food[];
  /** Foods marked "not sure". */
  unsure: Food[];
  likedCount: number;
  dislikedCount: number;
  superCount: number;
  unsureCount: number;
  /** Three derived headline traits shown in "Key Highlights". */
  highlights: Highlight[];
}
