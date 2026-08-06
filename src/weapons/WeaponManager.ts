import type { IUpdatable, IDisposable } from '../types';
import type { Weapon, WeaponContext } from './Weapon';
import { AssaultRifle, Pistol } from './Weapon';
import { WeaponType } from './WeaponType';
import { EventBus } from '../core/EventBus';
import type { ViewModelManager } from '../viewmodel/ViewModelManager';

export class WeaponManager implements IUpdatable, IDisposable {
  private currentWeaponIndex = 0;
  private weaponList: Weapon[] = [];
  private viewModelManager?: ViewModelManager;

  constructor() {
    const ar = new AssaultRifle();
    const pistol = new Pistol();

    this.weaponList = [ar, pistol];
    this.equipWeaponIndex(0);

    EventBus.getInstance().on('mouse:wheel', this.onMouseWheel);
  }

  setViewModelManager(vm: ViewModelManager): void {
    this.viewModelManager = vm;
    if (this.getCurrentWeapon()) {
      this.viewModelManager.setWeapon(this.getCurrentWeapon()!.config.type);
    }
  }

  equipWeaponIndex(index: number): void {
    if (index < 0 || index >= this.weaponList.length) return;

    const previous = this.getCurrentWeapon();
    const target = this.weaponList[index];

    if (previous && previous !== target) {
      previous.unequip();
    }

    this.currentWeaponIndex = index;
    target.equip();

    if (this.viewModelManager) {
      this.viewModelManager.setWeapon(target.config.type);
    }

    console.log(`[WeaponManager] Switched to ${target.config.name}`);
  }

  equipWeaponType(type: WeaponType): void {
    const index = this.weaponList.findIndex((w) => w.config.type === type);
    if (index !== -1) {
      this.equipWeaponIndex(index);
    }
  }

  cycleWeapon(direction: number): void {
    const count = this.weaponList.length;
    if (count <= 1) return;
    const nextIndex = (this.currentWeaponIndex + direction + count) % count;
    this.equipWeaponIndex(nextIndex);
  }

  private onMouseWheel = ({ deltaY }: { deltaY: number }): void => {
    if (deltaY > 0) {
      this.cycleWeapon(1);
    } else if (deltaY < 0) {
      this.cycleWeapon(-1);
    }
  };

  getCurrentWeapon(): Weapon | null {
    return this.weaponList[this.currentWeaponIndex] || null;
  }

  primaryFire(): void {
    this.getCurrentWeapon()?.primaryFire();
  }

  secondaryFire(): void {
    this.getCurrentWeapon()?.secondaryFire();
  }

  reload(): void {
    this.getCurrentWeapon()?.reload();
  }

  update(deltaTime: number, elapsedTime?: number, context?: WeaponContext): void {
    // Update all weapons so background reloads are preserved and continue
    for (let i = 0; i < this.weaponList.length; i++) {
      const weapon = this.weaponList[i];
      if (i === this.currentWeaponIndex) {
        weapon.update(deltaTime, elapsedTime, context);
      } else {
        // Background reload update for inactive weapon
        weapon.update(deltaTime, elapsedTime, undefined);
      }
    }
  }

  dispose(): void {
    EventBus.getInstance().off('mouse:wheel', this.onMouseWheel);
    const active = this.getCurrentWeapon();
    if (active) {
      active.unequip();
    }
    this.weaponList = [];
  }
}
