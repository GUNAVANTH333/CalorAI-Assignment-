# CalorAI — Taste Profile

A beautiful, swipeable food-preference app built with **React Native (Expo)**. New users
swipe through foods they love and dislike so CalorAI can recommend meals tailored to their
taste. Built to recreate the CalorAI Figma designs with a modern frosted-glass / card-based
aesthetic and smooth, 60fps swipe interactions on **both iOS and Android**.

> Test task for CalorAI — React Native iOS/Android Developer.

---

## ✨ Features

**Core**
- **Intro screen** — onboarding with an animated frosted hero card and a clear "Start
  Swiping" call-to-action.
- **Swipe screen** — a stack of food cards you can:
  - Swipe **right** to like, **left** to dislike, **up** to super-like, **down** to mark unsure.
  - Use **tap buttons** as an alternative to swiping (dislike / not sure / super like / like).
  - Track progress with an animated **green progress bar** + live counter.
- **Results screen** — a generated taste profile: Key Highlights, Lifestyle & Goals, and a
  paged breakdown of Foods You Love / Hate / Favorite Cuisines / Still Deciding.
- **Glass bottom navigation** — blur-style bar that switches between Home, Swipe and Results.
- **Consistent dark theme** — gradient backgrounds with a green accent, matching the Figma.

**Bonus (all implemented)**
- Animated gradient background with slowly drifting green glow.
- Real **profile-generation logic** — highlights/traits are derived from your actual swipes.
- Advanced swipe animations — **card rotation**, **spring physics**, directional overlays
  (No / Yes / Superlike / Unsure).
- **Haptic feedback** on threshold-cross, swipe commit, button press and undo.
- **Undo** the last swipe.
- Onboarding fade-in / slide-up animations.

---

## 🚀 Setup & Running (Expo Go)

**Prerequisites:** Node 18+ and the **Expo Go** app on your phone (iOS or Android), or an
iOS Simulator / Android Emulator.

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npx expo start
```

Then:
- **Phone:** scan the QR code with Expo Go (Android) or the Camera app (iOS).
- **iOS Simulator:** press `i` in the terminal.
- **Android Emulator:** press `a` in the terminal.

No environment variables, login, or backend required — all food data is hardcoded.

---

## 🧱 Tech Stack & Libraries (and why)

| Library | Why |
| --- | --- |
| **Expo (managed)** | Required run target (Expo Go); fast cross-platform iteration. |
| **TypeScript** | Type-safe food data, navigation, and swipe state. |
| **@react-navigation** (native / bottom-tabs / native-stack) | Screen navigation + a **custom glass tab bar**. |
| **react-native-gesture-handler** | Native-driven pan gestures for the swipe deck. |
| **react-native-reanimated** (v4 + worklets) | 60fps animations on the **UI thread** — card transforms, overlays, progress, gradient. |
| **expo-blur** | Real frosted-glass blur on iOS. |
| **expo-linear-gradient** | Gradient backgrounds + the Superlike pill gradient. |
| **expo-haptics** | Tactile feedback for swipes and buttons. |
| **expo-image** | Cached, fast loading of remote Unsplash food images. |
| **@expo/vector-icons** | Action-button and tab-bar icons. |

---

## 🪟 How platform differences (iOS vs Android) are handled

Native backdrop blur behaves differently across platforms — on Android `expo-blur` is
unreliable and can render an empty/transparent surface. The glass components handle this
explicitly:

- **`GlassCard`** and **`GlassTabBar`**: on **iOS** they render a real `BlurView`
  (intensity 24–40, dark tint) with a faint white overlay + hairline border + shadow. On
  **Android** they fall back to a **semi-transparent solid fill** (`rgba(24,28,32,0.72)` for
  cards, a near-opaque bar for the tab bar) with the same border, radius and elevation — so
  the glass always reads as a crisp surface and never looks broken or empty.
- **Shadows**: `theme.shadow()` maps to iOS `shadow*` props and Android `elevation`.
- **Haptics** are guarded so they no-op on web.
- All animations run via Reanimated worklets on the UI thread, so swipe performance stays
  smooth on lower-end Android devices.

See [src/components/GlassCard.tsx](src/components/GlassCard.tsx) and
[src/components/GlassTabBar.tsx](src/components/GlassTabBar.tsx).

---

## 🗂️ Project structure

```
App.tsx                       # Providers: GestureHandler, SafeArea, Navigation, TasteProfile
src/
  theme/                      # Dark theme tokens (colors, spacing, radius, shadow helper)
  data/foods.ts               # Hardcoded foods + cuisines (from the brief)
  types.ts                    # Food, Cuisine, SwipeDirection, ProfileResult
  state/TasteProfileContext   # Swipe history + undo/reset + derived profile
  logic/
    generateProfile.ts        # Derives highlights + loved/hated lists from swipes
    resultsContent.ts         # Mock Lifestyle/Goals + lightly-derived cuisines
  navigation/RootTabs.tsx     # Bottom-tab navigator
  components/
    GradientBackground, GlassCard, GlassTabBar, ProgressBar, ActionButton,
    SwipeCard, SwipeDeck, results/{HighlightsCard, ChecklistCard, Carousel}
  screens/
    IntroScreen, SwipeScreen, ResultsScreen
```

**Separation of concerns:** gesture/animation logic lives in `SwipeCard`; deck/stack
management in `SwipeDeck`; all preference state in `TasteProfileContext`; pure
profile derivation in `logic/`; presentational glass primitives are reused across screens.

---

## 🧠 Profile-generation logic

`generateProfile()` ([src/logic/generateProfile.ts](src/logic/generateProfile.ts)) tallies
the `category` and `tags` of liked (like + super) vs disliked foods to produce three **Key
Highlights** (e.g. dominant protein likes → "Carnivore 🥩", strong fruit/italian/japanese
tags → matching traits), padded to three for a stable layout. **Foods You Love / Hate / Still
Deciding** come straight from the swipe sets, and **Favorite Cuisines** are lightly derived
from liked tags. Change your swipes and the results change.

---

## ⚖️ Assumptions & trade-offs

- **Mocked data:** *Lifestyle & Goals* (Active, Gym-Goer, …) and part of *Favorite Cuisines*
  aren't derivable from food swipes alone, so they're realistic static content matching the
  Figma (clearly marked in [src/logic/resultsContent.ts](src/logic/resultsContent.ts)).
- **Card content:** the Figma swipe card shows a circular food thumbnail + name; I kept that
  layout and added a small tag row for life. Card copy uses the real food name (the Figma's
  "I love eating salads" was placeholder text).
- **Android blur fallback** is intentional (see above) rather than forcing a blur that looks
  broken.
- **No tests** — per the brief this is a UI task; verification is manual / via the video.

---

## ⏱️ Time breakdown (~6.5h)

| Phase | Time |
| --- | --- |
| Project setup, theme, data, navigation shell | ~1.0h |
| Glass components + cross-platform fallbacks | ~1.0h |
| Intro screen + onboarding animations | ~0.5h |
| Swipe deck, gestures, overlays, buttons, haptics, undo | ~2.0h |
| State + profile-generation logic | ~0.5h |
| Results screen (highlights, lifestyle, paged carousels) | ~1.0h |
| Polish, cross-platform QA, README | ~0.5h |

---

## 🤖 AI tool usage

Built with **Claude Code** (Anthropic) as a pair-programmer: scaffolding the Expo project,
authoring components/animations, wiring the gesture + Reanimated logic, and writing this
README. Every step was reviewed, type-checked (`tsc`) and validated by bundling for both iOS
and Android before moving on. AI accelerated boilerplate and cross-platform handling so the
time went into interaction polish and visual fidelity.

---

## ✅ Definition of Done checklist

- [x] Runs on Expo Go (iOS + Android) — bundles cleanly for both platforms
- [x] All 3 core screens implemented
- [x] Swipe gestures (4-way) + tap buttons
- [x] Glass effects with graceful Android fallback
- [x] Bottom navigation
- [x] Progress bar updates as you swipe
- [x] README with setup, libraries, platform notes, assumptions, time & AI usage
