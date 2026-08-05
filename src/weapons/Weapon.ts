import type { WeaponConfig } from './WeaponConfig';
import { DefaultWeaponConfigs } from './WeaponConfig';
import { WeaponType } from './WeaponType';

export abstract class Weapon {
  readonly config: WeaponConfig;
  isEquipped = false;
  currentAmmo: number;

  constructor(config: WeaponConfig) {
    this.config = config;
    this.currentAmmo = config.magazineSize;
  }

  equip(): void {
    this.isEquipped = true;
  }

  unequip(): void {
    this.isEquipped = false;
  }

  update(_deltaTime: number, _elapsedTime?: number): void {
  }

  primaryFire(): void {
  }

  secondaryFire(): void {
  }

  reload(): void {
  }
}

export class AssaultRifle extends Weapon {
  constructor(config: WeaponConfig = DefaultWeaponConfigs[WeaponType.AssaultRifle]) {
    super(config);
  }
}
