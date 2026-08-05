import type { WeaponType } from './WeaponType';

export interface WeaponConfig {
  name: string;
  type: WeaponType;
  damage: number;
  fireRate: number;
  magazineSize: number;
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
    reloadTime: 2.0,
    automatic: true,
  },
};
