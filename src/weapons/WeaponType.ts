export const WeaponType = {
  AssaultRifle: 'AssaultRifle',
} as const;

export type WeaponType = typeof WeaponType[keyof typeof WeaponType];
