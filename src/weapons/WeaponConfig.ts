import type { WeaponType } from './WeaponType';

export interface WeaponConfig {
  name: string;
  type: WeaponType;
  damage: number;
  fireRate: number;
  magazineSize: number;
  reserveAmmo: number;
  reloadTime: number;
  automatic: boolean;
}

export const DefaultWeaponConfigs: Record<WeaponType, WeaponConfig> = {
  AssaultRifle: {
    name: 'Assault Rifle',
    type: 'AssaultRifle',
    damage: 25,
    fireRate: 10,
    magazineSize: 30,
    reserveAmmo: 90,
    reloadTime: 2.0,
    automatic: true,
  },
  Pistol: {
    name: 'Pistol',
    type: 'Pistol',
    damage: 40,
    fireRate: 3,
    magazineSize: 12,
    reserveAmmo: 48,
    reloadTime: 1.5,
    automatic: false,
  },
};
