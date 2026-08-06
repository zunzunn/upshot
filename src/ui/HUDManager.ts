import type { IUpdatable, IDisposable } from '../types';
import type { PlayerController } from '../player/PlayerController';
import type { WeaponManager } from '../weapons/WeaponManager';

export class HUDManager implements IUpdatable, IDisposable {
  private static instance: HUDManager;

  private containerEl: HTMLDivElement;
  private crosshairEl: HTMLDivElement;
  private healthEl: HTMLDivElement;
  private ammoEl: HTMLDivElement;
  private weaponEl: HTMLDivElement;
  private damageFlashEl: HTMLDivElement;

  private crosshairGap = 4;
  private targetCrosshairGap = 4;
  private damageFlashTimer = 0;
  private readonly damageFlashDuration = 0.15; // 150ms

  constructor(
    private player?: PlayerController,
    private weaponManager?: WeaponManager,
  ) {
    HUDManager.instance = this;

    // Outer HUD Container
    this.containerEl = document.createElement('div');
    this.containerEl.id = 'gameplay-hud';
    this.containerEl.style.cssText = [
      'position:fixed',
      'inset:0',
      'pointer-events:none',
      'user-select:none',
      'z-index:9000',
      'font-family:system-ui, -apple-system, sans-serif',
    ].join(';');

    // 1. Crosshair Elements
    this.crosshairEl = document.createElement('div');
    this.crosshairEl.id = 'hud-crosshair';
    this.crosshairEl.style.cssText = [
      'position:absolute',
      'top:50%',
      'left:50%',
      'transform:translate(-50%, -50%)',
      'width:32px',
      'height:32px',
    ].join(';');

    this.crosshairEl.innerHTML = `
      <div id="ch-top" style="position:absolute;top:0;left:15px;width:2px;height:7px;background:#fff;box-shadow:0 0 2px #000;transition:transform 40ms linear"></div>
      <div id="ch-bottom" style="position:absolute;bottom:0;left:15px;width:2px;height:7px;background:#fff;box-shadow:0 0 2px #000;transition:transform 40ms linear"></div>
      <div id="ch-left" style="position:absolute;left:0;top:15px;width:7px;height:2px;background:#fff;box-shadow:0 0 2px #000;transition:transform 40ms linear"></div>
      <div id="ch-right" style="position:absolute;right:0;top:15px;width:7px;height:2px;background:#fff;box-shadow:0 0 2px #000;transition:transform 40ms linear"></div>
      <div id="ch-dot" style="position:absolute;top:15px;left:15px;width:2px;height:2px;background:#fff;border-radius:50%"></div>
    `;

    // 2. Health Display (Bottom Left)
    this.healthEl = document.createElement('div');
    this.healthEl.id = 'hud-health';
    this.healthEl.style.cssText = [
      'position:absolute',
      'bottom:24px',
      'left:24px',
      'padding:10px 16px',
      'background:rgba(15, 20, 28, 0.75)',
      'backdrop-filter:blur(8px)',
      'border:1px solid rgba(255, 255, 255, 0.12)',
      'border-radius:8px',
      'color:#ffffff',
      'font-weight:700',
      'font-size:16px',
      'letter-spacing:1px',
      'box-shadow:0 4px 20px rgba(0,0,0,0.4)',
    ].join(';');

    // 3. Bottom Right Container for Weapon & Ammo
    const rightBox = document.createElement('div');
    rightBox.style.cssText = [
      'position:absolute',
      'bottom:24px',
      'right:24px',
      'padding:10px 18px',
      'background:rgba(15, 20, 28, 0.75)',
      'backdrop-filter:blur(8px)',
      'border:1px solid rgba(255, 255, 255, 0.12)',
      'border-radius:8px',
      'text-align:right',
      'box-shadow:0 4px 20px rgba(0,0,0,0.4)',
    ].join(';');

    this.weaponEl = document.createElement('div');
    this.weaponEl.id = 'hud-weapon';
    this.weaponEl.style.cssText = [
      'font-size:12px',
      'font-weight:600',
      'color:rgba(255, 255, 255, 0.65)',
      'text-transform:uppercase',
      'letter-spacing:1.5px',
      'margin-bottom:2px',
    ].join(';');

    this.ammoEl = document.createElement('div');
    this.ammoEl.id = 'hud-ammo';
    this.ammoEl.style.cssText = [
      'font-size:22px',
      'font-weight:800',
      'color:#ffffff',
      'letter-spacing:1px',
    ].join(';');

    rightBox.appendChild(this.weaponEl);
    rightBox.appendChild(this.ammoEl);

    // 4. Red Screen-Edge Damage Flash Indicator
    this.damageFlashEl = document.createElement('div');
    this.damageFlashEl.id = 'hud-damage-flash';
    this.damageFlashEl.style.cssText = [
      'position:absolute',
      'inset:0',
      'box-shadow:inset 0 0 100px 30px rgba(255, 0, 0, 0.85)',
      'opacity:0',
      'transition:opacity 50ms ease-out',
      'pointer-events:none',
    ].join(';');

    this.containerEl.appendChild(this.crosshairEl);
    this.containerEl.appendChild(this.healthEl);
    this.containerEl.appendChild(rightBox);
    this.containerEl.appendChild(this.damageFlashEl);

    document.body.appendChild(this.containerEl);
  }

  static getInstance(): HUDManager {
    return HUDManager.instance;
  }

  setReferences(player: PlayerController, weaponManager: WeaponManager): void {
    this.player = player;
    this.weaponManager = weaponManager;
  }

  onShotFired(): void {
    this.crosshairGap = 10;
  }

  triggerDamageFlash(): void {
    this.damageFlashTimer = this.damageFlashDuration;
    this.damageFlashEl.style.opacity = '1';
  }

  update(dt: number, _elapsed: number): void {
    // 1. Crosshair Recovery
    this.crosshairGap += (this.targetCrosshairGap - this.crosshairGap) * Math.min(1.0, dt * 15);
    const offset = (this.crosshairGap - 4).toFixed(1);

    const top = this.crosshairEl.querySelector('#ch-top') as HTMLElement;
    const bottom = this.crosshairEl.querySelector('#ch-bottom') as HTMLElement;
    const left = this.crosshairEl.querySelector('#ch-left') as HTMLElement;
    const right = this.crosshairEl.querySelector('#ch-right') as HTMLElement;

    if (top) top.style.transform = `translateY(-${offset}px)`;
    if (bottom) bottom.style.transform = `translateY(${offset}px)`;
    if (left) left.style.transform = `translateX(-${offset}px)`;
    if (right) right.style.transform = `translateX(${offset}px)`;

    // 2. Health Display & Dynamic Colors
    if (this.player) {
      const curHp = this.player.health.currentHealth;
      const maxHp = this.player.health.maxHealth;
      const ratio = curHp / maxHp;

      let color = '#44ff88'; // Green (>60%)
      if (ratio <= 0.3) {
        color = '#ff3344'; // Red (<30%)
      } else if (ratio <= 0.6) {
        color = '#ffcc00'; // Yellow (30-60%)
      }

      this.healthEl.innerHTML = `Health: <span style="color:${color};font-weight:800">${curHp}</span>`;
    }

    // 3. Ammo & Weapon Display
    if (this.weaponManager) {
      const weapon = this.weaponManager.getCurrentWeapon();
      if (weapon) {
        this.weaponEl.textContent = weapon.config.name;
        this.ammoEl.textContent = `${weapon.currentMagazine} / ${weapon.reserveAmmo}`;
      } else {
        this.weaponEl.textContent = 'NONE';
        this.ammoEl.textContent = '0 / 0';
      }
    }

    // 4. Damage Flash Timer Update
    if (this.damageFlashTimer > 0) {
      this.damageFlashTimer -= dt;
      if (this.damageFlashTimer <= 0) {
        this.damageFlashTimer = 0;
        this.damageFlashEl.style.opacity = '0';
      }
    }
  }

  dispose(): void {
    if (this.containerEl.parentNode) {
      this.containerEl.parentNode.removeChild(this.containerEl);
    }
  }
}
