export const WeaponType = {
  AssaultRifle: 'AssaultRifle',
  Pistol: 'Pistol',
} as const;

export type WeaponType = typeof WeaponType[keyof typeof WeaponType];
