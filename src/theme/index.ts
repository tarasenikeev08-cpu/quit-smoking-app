/**
 * Ember's fixed design tokens: palette, radii and the few sizes that are real
 * pixels. All layout and type sizes are screen-relative and live in
 * ./metrics.ts (Ember_Proportions.md).
 */
export const colors = {
  paper: '#F4F3EF', // screen background (warm, not white)
  card: '#FBFBF9',
  ink: '#1A1A17', // text / strong strokes / fills
  muted: '#9A988F', // labels / secondary / inactive icons
  border: '#E2E0D8', // light border
  borderStrong: '#1A1A17',
  hair: '#E7E5DD',
  accent: '#F2A61E', // flame
  accent2: '#F6C945', // flame core
  accent3: '#FBE9A8', // flame inner core
  pill: '#E8E6DE', // hold-bar resting fill
  soft: '#ECEAE2',
  softer: '#EFEDE5',
  frame: '#C9C7BE', // locked tints
  onInk: '#F4F3EF', // text on ink surfaces
  mutedOnInk: '#7A7A74',
} as const;

/** Card internal padding. */
export const cardPadding = 16;

export const radius = {
  card: 16, // 14–16
  cardSm: 14,
  stat: 12,
} as const;

/** The few fixed-pixel controls. Everything else scales: see ./metrics.ts. */
export const controls = {
  tabBar: {height: 56},
  tabIcon: 24,
  headerIcon: 20,
} as const;
