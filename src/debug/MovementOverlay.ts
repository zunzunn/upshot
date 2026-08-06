import type { IUpdatable, IDisposable } from '../types';
import type { PlayerController } from '../player/PlayerController';
import type { Renderer } from '../engine/Renderer';
import type { CollisionSolver } from '../collision/CollisionSolver';
import type { WeaponManager } from '../weapons/WeaponManager';
import { ImpactManager } from '../managers/ImpactManager';
import { EnemyManager } from '../ai/EnemyManager';
import { InputService } from '../input/InputService';
import { Actions } from '../input/InputActions';
import { HeroManager } from '../heroes/HeroManager';

export class MovementOverlay implements IUpdatable, IDisposable {
  private el: HTMLDivElement;
  private lines: HTMLDivElement[] = [];
  private visible = false;
  private frameCount = 0;
  private fpsAccum = 0;
  private currentFps = 0;
  private onKeyDown: (e: KeyboardEvent) => void;

  constructor(
    private player: PlayerController,
    private renderer?: Renderer,
    private solver?: CollisionSolver,
    private weaponManager?: WeaponManager,
  ) {
    this.el = document.createElement('div');
    this.el.style.cssText = [
      'position:fixed',
      'top:8px',
      'left:8px',
      'padding:8px 12px',
      'font-family:monospace',
      'font-size:12px',
      'line-height:1.5',
      'color:#0f0',
      'background:rgba(0,0,0,0.85)',
      'border-radius:4px',
      'z-index:9999',
      'pointer-events:none',
      'user-select:none',
      'display:none',
    ].join(';');

    for (let i = 0; i < 35; i++) {
      const line = document.createElement('div');
      this.el.appendChild(line);
      this.lines.push(line);
    }

    document.body.appendChild(this.el);

    this.onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'F3') {
        this.visible = !this.visible;
        this.el.style.display = this.visible ? '' : 'none';
      }
    };
    window.addEventListener('keydown', this.onKeyDown);
  }

  update(dt: number, _elapsed: number): void {
    if (!this.visible) return;

    this.frameCount++;
    this.fpsAccum += dt;
    if (this.fpsAccum >= 1) {
      this.currentFps = Math.round(this.frameCount / this.fpsAccum);
      this.frameCount = 0;
      this.fpsAccum = 0;
    }

    const frameMs = dt * 1000;
    const v = this.player.motor.state.velocity;
    const hSpeed = Math.sqrt(v.x * v.x + v.z * v.z);
    const tSpeed = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);

    const inputService = InputService.getInstance();
    const w = inputService.isActionPressed(Actions.moveForward);
    const a = inputService.isActionPressed(Actions.moveLeft);
    const s = inputService.isActionPressed(Actions.moveBackward);
    const d = inputService.isActionPressed(Actions.moveRight);

    this.lines[0].textContent = `FPS: ${this.currentFps} | Frame: ${frameMs.toFixed(2)}ms`;

    if (this.renderer) {
      const info = this.renderer.info;
      this.lines[1].textContent = `Render: DC: ${info.render.calls} | Tri: ${info.render.triangles} | Geom: ${info.memory.geometries} | Tex: ${info.memory.textures}`;
    } else {
      this.lines[1].textContent = '';
    }

    this.lines[2].textContent = `HorizontalSpeed: ${hSpeed.toFixed(2)}`;
    this.lines[3].textContent = `T Speed: ${tSpeed.toFixed(2)} | V Vel: ${v.y.toFixed(2)}`;
    this.lines[4].textContent = `Sliding: ${this.player.state.isSliding}`;
    this.lines[5].textContent = `Grounded: ${this.player.state.isGrounded}`;
    this.lines[6].textContent = `Sprinting: ${this.player.state.isSprinting}`;
    this.lines[7].textContent = `Bunny Hop: ${this.player.motor.bunnyHopCount}`;
    this.lines[8].textContent = `WallRunning: ${this.player.motor.isWallRunning} | WallJumpAvailable: ${this.player.state.canWallJump}`;
    this.lines[9].textContent = `WallRunTimer: ${this.player.motor.wallRunTimer.toFixed(2)}`;

    if (this.solver) {
      const n = this.solver.wallNormal;
      this.lines[10].textContent = this.solver.isTouchingWall
        ? `TouchingWall: true | WallNormal: (${n ? n.x.toFixed(2) : '0'}, ${n ? n.y.toFixed(2) : '0'}, ${n ? n.z.toFixed(2) : '0'})`
        : 'TouchingWall: false';
    } else {
      this.lines[10].textContent = '';
    }

    this.lines[11].textContent = `Grappling: ${this.player.state.isGrappling}`;
    this.lines[12].textContent = `GrappleDistance: ${this.player.state.grappleDistance.toFixed(2)}`;
    this.lines[13].textContent = `Dashing: ${this.player.state.isDashing}`;
    this.lines[14].textContent = `DashAvailable: ${this.player.state.dashAvailable}`;
    this.lines[15].textContent = `DashCooldown: ${this.player.state.dashCooldown.toFixed(2)}`;

    // Required Investigation Debug Fields
    this.lines[16].textContent = `PlayerHealth: ${this.player.health.currentHealth} / ${this.player.health.maxHealth}`;
    this.lines[17].textContent = `CurrentMovementState: ${this.player.state.currentMovementState}`;
    this.lines[18].textContent = `PlayerControllerEnabled: ${!this.player.isDead()}`;
    this.lines[19].textContent = `Input W/A/S/D: W:${w} A:${a} S:${s} D:${d}`;
    this.lines[20].textContent = `CanMove: ${!this.player.isDead()}`;
    this.lines[21].textContent = `IsDead: ${this.player.isDead()}`;

    const weapon = this.weaponManager?.getCurrentWeapon();
    this.lines[22].textContent = `CurrentWeapon: ${weapon ? weapon.config.name : 'None'}`;
    this.lines[23].textContent = `Magazine: ${weapon ? weapon.currentMagazine : 0} / ${weapon ? weapon.config.magazineSize : 0}`;
    this.lines[24].textContent = `Reserve Ammo: ${weapon ? weapon.reserveAmmo : 0}`;
    this.lines[25].textContent = `Reloading: ${weapon ? weapon.isReloading : false}`;
    this.lines[26].textContent = `ActiveDecals: ${ImpactManager.getInstance().activeDecalCount}`;

    const enemy = EnemyManager.getInstance().primaryEnemy;
    if (enemy) {
      this.lines[27].textContent = `EnemyState: ${enemy.state}`;
      this.lines[28].textContent = `EnemyHealth: ${enemy.health.currentHealth} / ${enemy.health.maxHealth}`;
      this.lines[29].textContent = `DistanceToPlayer: ${enemy.getDistanceToPlayer().toFixed(1)}m`;
      this.lines[30].textContent = `EnemyAttackCooldown: ${Math.max(0, enemy.attackCooldownTimer).toFixed(1)}s`;
    } else {
      this.lines[27].textContent = `EnemyState: None`;
      this.lines[28].textContent = `EnemyHealth: 0 / 0`;
      this.lines[29].textContent = `DistanceToPlayer: 0.0m`;
      this.lines[30].textContent = `EnemyAttackCooldown: 0.0s`;
    }

    const hero = HeroManager.getInstance().getCurrentHero();
    this.lines[31].textContent = `CurrentHero: ${hero ? hero.name : 'None'}`;
    this.lines[32].textContent = `PassiveCooldown: ${hero ? hero.passive.cooldownRemaining().toFixed(1) : '0.0'}s`;
    this.lines[33].textContent = `UltimateCooldown: ${hero ? hero.ultimate.cooldownRemaining().toFixed(1) : '0.0'}s`;
  }

  dispose(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    this.el.remove();
  }
}
