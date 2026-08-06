import type { IUpdatable, IDisposable } from '../types';
import type { Weapon, WeaponContext } from './Weapon';
import { AssaultRifle } from './Weapon';

export class WeaponManager implements IUpdatable, IDisposable {
  private currentWeapon: Weapon | null = null;
  private weapons = new Map<string, Weapon>();

  constructor() {
    const defaultWeapon = new AssaultRifle();
    this.addWeapon(defaultWeapon);
    this.equipWeapon(defaultWeapon.config.type);
  }

  addWeapon(weapon: Weapon): void {
    this.weapons.set(weapon.config.type, weapon);
  }

  equipWeapon(type: string): void {
    const targetWeapon = this.weapons.get(type);
    if (!targetWeapon) return;

    if (this.currentWeapon && this.currentWeapon !== targetWeapon) {
      this.currentWeapon.unequip();
    }

    this.currentWeapon = targetWeapon;
    this.currentWeapon.equip();
  }

  getCurrentWeapon(): Weapon | null {
    return this.currentWeapon;
  }

  primaryFire(): void {
    this.currentWeapon?.primaryFire();
  }

  secondaryFire(): void {
    this.currentWeapon?.secondaryFire();
  }

  reload(): void {
    this.currentWeapon?.reload();
  }

  update(deltaTime: number, elapsedTime?: number, context?: WeaponContext): void {
    if (this.currentWeapon && this.currentWeapon.isEquipped) {
      this.currentWeapon.update(deltaTime, elapsedTime, context);
    }
  }

  dispose(): void {
    if (this.currentWeapon) {
      this.currentWeapon.unequip();
      this.currentWeapon = null;
    }
    this.weapons.clear();
  }
}
