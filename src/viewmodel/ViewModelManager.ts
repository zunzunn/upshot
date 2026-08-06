import { Camera, Euler, Group, Quaternion, Vector3 } from 'three';
import type { IUpdatable, IDisposable } from '../types';
import type { PlayerController } from '../player/PlayerController';
import { AssaultRifleViewModel } from './AssaultRifleViewModel';
import { PistolViewModel } from './PistolViewModel';
import { WeaponType } from '../weapons/WeaponType';
import { EventBus } from '../core/EventBus';

export class ViewModelManager implements IUpdatable, IDisposable {
  readonly viewmodelGroup = new Group();
  private arViewModel: AssaultRifleViewModel;
  private pistolViewModel: PistolViewModel;
  private activeWeaponModel: AssaultRifleViewModel | PistolViewModel;

  // Base viewmodel transform specified by requirement
  private basePos = new Vector3(0.25, -0.25, -0.5);
  private baseRot = new Euler(0.03, -0.05, -0.02, 'YXZ');

  private currentPos = new Vector3().copy(this.basePos);
  private currentRot = new Euler().copy(this.baseRot);
  private targetPos = new Vector3();
  private targetRot = new Euler();
  private currentQuat = new Quaternion();
  private targetQuat = new Quaternion();

  // Recoil configuration & state (M4.7.1)
  private recoilPosOffset = new Vector3();
  private recoilRotOffset = new Vector3(); // (pitch, yaw, roll)
  private readonly viewKickBack = 0.08;
  private readonly viewKickUp = (4.0 * Math.PI) / 180; // 4.0° pitch up
  private readonly viewKickSide = (0.25 * Math.PI) / 180; // ±0.25° side
  private readonly recoilRecovery = 10;

  // Weapon Sway Configuration (M4.8)
  private mouseSwayYaw = 0;
  private mouseSwayPitch = 0;
  private readonly mouseSwayMax = (2.5 * Math.PI) / 180; // 2.5° max
  private readonly mouseSwayFactor = 0.0004;
  private readonly movementSway = 0.03;
  private readonly sprintMultiplier = 1.5;
  private readonly landingDip = 0.04;
  private readonly swayRecovery = 12;

  private landingDipOffset = 0;
  private jumpUpOffset = 0;
  private prevGrounded = true;

  // Muzzle Flash Configuration (M4.9)
  private flashTimer = 0;
  private readonly muzzleFlashLifetime = 0.05;

  constructor(
    private camera: Camera,
    private player: PlayerController,
  ) {
    this.arViewModel = new AssaultRifleViewModel();
    this.pistolViewModel = new PistolViewModel();
    this.pistolViewModel.group.visible = false;

    this.viewmodelGroup.add(this.arViewModel.group);
    this.viewmodelGroup.add(this.pistolViewModel.group);
    this.activeWeaponModel = this.arViewModel;

    this.viewmodelGroup.position.copy(this.basePos);
    this.viewmodelGroup.rotation.copy(this.baseRot);
    this.viewmodelGroup.name = 'ViewModelContainer';
    this.viewmodelGroup.userData.noCollide = true;
  }

  init(): void {
    this.camera.add(this.viewmodelGroup);
    EventBus.getInstance().on('mouse:moved', this.onMouseMove);
  }

  setWeapon(type: WeaponType): void {
    if (type === WeaponType.AssaultRifle) {
      this.arViewModel.group.visible = true;
      this.pistolViewModel.group.visible = false;
      this.activeWeaponModel = this.arViewModel;
    } else if (type === WeaponType.Pistol) {
      this.arViewModel.group.visible = false;
      this.pistolViewModel.group.visible = true;
      this.activeWeaponModel = this.pistolViewModel;
    }
  }

  applyRecoil(): void {
    this.recoilPosOffset.z += this.viewKickBack;
    this.recoilRotOffset.x -= this.viewKickUp;

    const sideAngle = (Math.random() - 0.5) * 2 * this.viewKickSide;
    this.recoilRotOffset.y += sideAngle;
    this.recoilRotOffset.z += sideAngle * 0.5;
  }

  triggerMuzzleFlash(): void {
    if (!this.activeWeaponModel) return;
    const flashGroup = this.activeWeaponModel.muzzleFlashGroup;
    flashGroup.visible = true;
    this.flashTimer = this.muzzleFlashLifetime;

    const randomAngle = Math.random() * Math.PI * 2;
    flashGroup.rotation.z = randomAngle;

    const scale = 0.8 + Math.random() * 0.4; // ±20% size variation
    flashGroup.scale.set(scale, scale, scale);
  }

  private onMouseMove = ({ deltaX, deltaY }: { deltaX: number; deltaY: number }): void => {
    this.mouseSwayYaw -= deltaX * this.mouseSwayFactor;
    this.mouseSwayPitch -= deltaY * this.mouseSwayFactor;

    this.mouseSwayYaw = Math.max(-this.mouseSwayMax, Math.min(this.mouseSwayMax, this.mouseSwayYaw));
    this.mouseSwayPitch = Math.max(-this.mouseSwayMax, Math.min(this.mouseSwayMax, this.mouseSwayPitch));
  };

  update(dt: number, elapsedTime: number): void {
    const state = this.player.state;
    const motorState = this.player.motor.state;

    // 0. Update Muzzle Flash lifetime
    if (this.flashTimer > 0) {
      this.flashTimer -= dt;
      if (this.flashTimer <= 0) {
        this.flashTimer = 0;
        if (this.activeWeaponModel) {
          this.activeWeaponModel.muzzleFlashGroup.visible = false;
        }
      }
    }

    // 1. Landing & Jump Sway detection
    const isGrounded = motorState.grounded;
    if (!this.prevGrounded && isGrounded) {
      this.landingDipOffset = -this.landingDip;
    } else if (this.prevGrounded && !isGrounded && motorState.velocity.y > 0) {
      this.jumpUpOffset = 0.03;
    }
    this.prevGrounded = isGrounded;

    // 2. Smoothly recover offsets
    const recoveryFactor = Math.min(1.0, dt * this.recoilRecovery);
    this.recoilPosOffset.lerp(new Vector3(0, 0, 0), recoveryFactor);
    this.recoilRotOffset.x += (0 - this.recoilRotOffset.x) * recoveryFactor;
    this.recoilRotOffset.y += (0 - this.recoilRotOffset.y) * recoveryFactor;
    this.recoilRotOffset.z += (0 - this.recoilRotOffset.z) * recoveryFactor;

    const swayFactor = Math.min(1.0, dt * this.swayRecovery);
    this.mouseSwayYaw += (0 - this.mouseSwayYaw) * swayFactor;
    this.mouseSwayPitch += (0 - this.mouseSwayPitch) * swayFactor;
    this.landingDipOffset += (0 - this.landingDipOffset) * swayFactor;
    this.jumpUpOffset += (0 - this.jumpUpOffset) * swayFactor;

    // 3. Movement Sway calculation
    let offX = 0;
    let offY = 0;
    let offZ = 0;
    let rotX = 0;
    let rotY = 0;
    let rotZ = 0;

    const swayAmount = state.isSprinting
      ? this.movementSway * this.sprintMultiplier
      : this.movementSway;

    if (state.isDashing) {
      offY -= 0.06;
      offZ += 0.06;
      rotX -= 0.35;
    } else if (state.isSliding) {
      offY -= 0.12;
      const freq = 10;
      const bobX = Math.sin(elapsedTime * freq) * swayAmount;
      const bobY = Math.abs(Math.cos(elapsedTime * freq)) * swayAmount * 0.5;
      offX += bobX;
      offY += bobY;
      rotZ += 0.15 + bobX * 0.5;
      rotX -= 0.15;
    } else if (state.isSprinting) {
      offY -= 0.08;
      offZ += 0.04;
      rotX -= 0.25;
      if (state.isMoving && motorState.grounded) {
        const freq = 12;
        const bobX = Math.sin(elapsedTime * freq) * swayAmount;
        const bobY = Math.abs(Math.cos(elapsedTime * freq)) * swayAmount * 0.5;
        offX += bobX;
        offY += bobY;
        rotZ += bobX * 0.5;
      }
    } else if (state.isMoving && motorState.grounded) {
      const freq = 10;
      const bobX = Math.sin(elapsedTime * freq) * swayAmount;
      const bobY = Math.abs(Math.cos(elapsedTime * freq)) * swayAmount * 0.5;
      offX += bobX;
      offY += bobY;
      rotZ += bobX * 0.5;
    } else {
      const breathY = Math.sin(elapsedTime * 2.5) * 0.004;
      const breathX = Math.cos(elapsedTime * 1.25) * 0.002;
      offX += breathX;
      offY += breathY;
      rotX += breathY * 0.5;
    }

    // 4. Combine base, sway, recoil, landing, and jump offsets
    this.targetPos.set(
      this.basePos.x + offX + this.recoilPosOffset.x,
      this.basePos.y + offY + this.landingDipOffset + this.jumpUpOffset + this.recoilPosOffset.y,
      this.basePos.z + offZ + this.recoilPosOffset.z,
    );

    this.targetRot.set(
      this.baseRot.x + rotX + this.mouseSwayPitch + this.recoilRotOffset.x,
      this.baseRot.y + rotY + this.mouseSwayYaw + this.recoilRotOffset.y,
      this.baseRot.z + rotZ + this.mouseSwayYaw * 0.3 + this.recoilRotOffset.z,
      'YXZ',
    );

    // 5. Smooth interpolation
    const lerpFactor = Math.min(1.0, dt * 14);
    this.currentPos.lerp(this.targetPos, lerpFactor);
    this.viewmodelGroup.position.copy(this.currentPos);

    this.currentQuat.setFromEuler(this.currentRot);
    this.targetQuat.setFromEuler(this.targetRot);
    this.currentQuat.slerp(this.targetQuat, lerpFactor);
    this.currentRot.setFromQuaternion(this.currentQuat, 'YXZ');
    this.viewmodelGroup.rotation.copy(this.currentRot);
  }

  dispose(): void {
    EventBus.getInstance().off('mouse:moved', this.onMouseMove);
    if (this.viewmodelGroup.parent) {
      this.viewmodelGroup.parent.remove(this.viewmodelGroup);
    }
  }
}
