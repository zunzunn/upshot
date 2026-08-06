export const HeroType = {
  Runner: 'Runner',
} as const;

export type HeroType = typeof HeroType[keyof typeof HeroType];
