import {
  BufferGeometry,
  Line,
  LineBasicMaterial,
  Matrix3,
  Mesh,
  Object3D,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector3,
} from 'three';
import type { WeaponConfig } from './WeaponConfig';
import { DefaultWeaponConfigs } from './WeaponConfig';
import { WeaponType } from './WeaponType';
import type { Damageable } from '../combat/Damageable';
import { HitFeedbackManager } from '../managers/HitFeedbackManager';
import { ImpactManager } from '../managers/ImpactManager';
import { RecoilManager } from '../managers/RecoilManager';
import { HUDManager } from '../ui/HUDManager';

export interface WeaponContext {
  camera?: PerspectiveCamera;
  scene?: Scene;
  fireHeld?: boolean;
  firePressed?: boolean;
  reloadPressed?: boolean;
}

const _cameraPos = new Vector3();
const _cameraDir = new Vector3();
const _raycaster = new Raycaster();
const _normalMatrix = new Matrix3();

export abstract class Weapon {
  readonly config: WeaponConfig;
  isEquipped = false;
  currentMagazine: number;
  reserveAmmo: number;
  isReloading = false;
  reloadTimer = 0;
  fireTimer = 0;

  constructor(config: WeaponConfig) {
    this.config = config;
    this.currentMagazine = config.magazineSize;
    this.reserveAmmo = config.reserveAmmo;
  }

  get currentAmmo(): number {
    return this.currentMagazine;
  }

  equip(): void {
    this.isEquipped = true;
  }

  unequip(): void {
    this.isEquipped = false;
    this.isReloading = false;
    this.reloadTimer = 0;
  }

  primaryFire(): void {
  }

  secondaryFire(): void {
  }

  reload(): void {
    if (this.isReloading) return;
    if (this.currentMagazine >= this.config.magazineSize) return;
    if (this.reserveAmmo <= 0) return;

    this.isReloading = true;
    this.reloadTimer = this.config.reloadTime;
    console.log(`[Weapon] Reloading ${this.config.name}... (${this.config.reloadTime}s)`);
  }

  update(deltaTime: number, _elapsedTime?: number, context?: WeaponContext): void {
    if (this.fireTimer > 0) {
      this.fireTimer -= deltaTime;
    }

    if (this.isReloading) {
      this.reloadTimer -= deltaTime;
      if (this.reloadTimer <= 0) {
        this.isReloading = false;
        this.reloadTimer = 0;

        const needed = this.config.magazineSize - this.currentMagazine;
        const transfer = Math.min(needed, this.reserveAmmo);
        this.currentMagazine += transfer;
        this.reserveAmmo -= transfer;

        console.log(
          `[Weapon] Reload complete! Magazine: ${this.currentMagazine}/${this.config.magazineSize} | Reserve: ${this.reserveAmmo}`,
        );
      }
      return;
    }

    if (context?.reloadPressed) {
      this.reload();
      if (this.isReloading) return;
    }

    if (!context) return;

    const wantFire = this.config.automatic ? context.fireHeld : context.firePressed;

    if (wantFire && this.fireTimer <= 0 && this.currentMagazine > 0 && !this.isReloading) {
      this.fireTimer = 1 / this.config.fireRate;
      this.currentMagazine -= 1;
      this.fireHitscan(context.camera, context.scene);
      RecoilManager.getInstance().triggerRecoil();
      HUDManager.getInstance()?.onShotFired();
    }
  }

  protected fireHitscan(camera?: PerspectiveCamera, scene?: Scene): void {
    if (!camera || !scene) return;

    camera.getWorldPosition(_cameraPos);
    camera.getWorldDirection(_cameraDir);

    _raycaster.set(_cameraPos, _cameraDir);
    _raycaster.far = 100;

    const intersects = _raycaster.intersectObjects(scene.children, true);
    let validHit: any = null;

    for (const hit of intersects) {
      if (hit.object instanceof Mesh) {
        let parent: Object3D | null = hit.object;
        let isPlayer = false;
        while (parent) {
          if (parent.userData.isPlayer) {
            isPlayer = true;
            break;
          }
          parent = parent.parent;
        }
        if (!isPlayer) {
          validHit = hit;
          break;
        }
      }
    }

    const endPoint = validHit
      ? validHit.point.clone()
      : _cameraPos.clone().addScaledVector(_cameraDir, 100);

    if (validHit) {
      const hitNormal = validHit.face
        ? validHit.face.normal.clone().applyMatrix3(_normalMatrix.getNormalMatrix(validHit.object.matrixWorld))
        : new Vector3(0, 1, 0);

      ImpactManager.getInstance().spawnImpact(validHit.point, hitNormal, scene);

      const damageable: Damageable | undefined =
        validHit.object.userData?.damageable ||
        validHit.object.parent?.userData?.damageable;

      if (damageable && !damageable.isDead()) {
        const wasDeadBefore = damageable.isDead();
        damageable.takeDamage(this.config.damage);
        const isKill = !wasDeadBefore && damageable.isDead();

        HitFeedbackManager.getInstance().triggerHit(
          this.config.damage,
          isKill,
          validHit.point,
          validHit.object instanceof Mesh ? validHit.object : undefined,
          camera,
        );
      }

      console.log(
        `[Hitscan] Hit: true | Distance: ${validHit.distance.toFixed(2)} | Object: ${validHit.object.name || 'Mesh'} | Point: (${endPoint.x.toFixed(2)}, ${endPoint.y.toFixed(2)}, ${endPoint.z.toFixed(2)}) | Normal: (${hitNormal.x.toFixed(2)}, ${hitNormal.y.toFixed(2)}, ${hitNormal.z.toFixed(2)})`,
      );
    } else {
      console.log(`[Hitscan] Hit: false | Distance: 100.00 | Object: None`);
    }

    this.createDebugLine(_cameraPos, endPoint, scene);
  }

  private createDebugLine(start: Vector3, end: Vector3, scene: Scene): void {
    const geometry = new BufferGeometry().setFromPoints([start, end]);
    const material = new LineBasicMaterial({ color: 0xff0000 });
    const line = new Line(geometry, material);
    scene.add(line);

    setTimeout(() => {
      scene.remove(line);
      geometry.dispose();
      material.dispose();
    }, 100);
  }
}

export class AssaultRifle extends Weapon {
  constructor(config: WeaponConfig = DefaultWeaponConfigs[WeaponType.AssaultRifle]) {
    super(config);
  }
}

export class Pistol extends Weapon {
  constructor(config: WeaponConfig = DefaultWeaponConfigs[WeaponType.Pistol]) {
    super(config);
  }
}
