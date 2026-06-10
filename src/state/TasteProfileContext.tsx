import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { foods } from '../data/foods';
import { generateProfile } from '../logic/generateProfile';
import { ProfileResult, SwipeDirection, SwipeRecord } from '../types';

interface TasteProfileValue {
  /** The full deck, in order. */
  deck: typeof foods;
  /** Swipes recorded so far (chronological). */
  swipes: SwipeRecord[];
  /** Index of the next undecided card. */
  currentIndex: number;
  /** True once every card has been swiped. */
  isComplete: boolean;
  /** Derived taste profile (recomputed from swipes). */
  profile: ProfileResult;
  recordSwipe: (direction: SwipeDirection) => void;
  undo: () => void;
  reset: () => void;
}

const TasteProfileContext = createContext<TasteProfileValue | null>(null);

export function TasteProfileProvider({ children }: { children: React.ReactNode }) {
  const [swipes, setSwipes] = useState<SwipeRecord[]>([]);

  const deck = foods;
  const currentIndex = swipes.length;
  const isComplete = currentIndex >= deck.length;

  const recordSwipe = useCallback(
    (direction: SwipeDirection) => {
      setSwipes((prev) => {
        if (prev.length >= deck.length) return prev;
        const food = deck[prev.length];
        return [...prev, { food, direction }];
      });
    },
    [deck],
  );

  const undo = useCallback(() => {
    setSwipes((prev) => (prev.length === 0 ? prev : prev.slice(0, -1)));
  }, []);

  const reset = useCallback(() => setSwipes([]), []);

  const profile = useMemo(() => generateProfile(swipes), [swipes]);

  const value = useMemo<TasteProfileValue>(
    () => ({ deck, swipes, currentIndex, isComplete, profile, recordSwipe, undo, reset }),
    [deck, swipes, currentIndex, isComplete, profile, recordSwipe, undo, reset],
  );

  return <TasteProfileContext.Provider value={value}>{children}</TasteProfileContext.Provider>;
}

export function useTasteProfile() {
  const ctx = useContext(TasteProfileContext);
  if (!ctx) throw new Error('useTasteProfile must be used within a TasteProfileProvider');
  return ctx;
}
