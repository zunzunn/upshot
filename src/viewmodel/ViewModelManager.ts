import { Camera, Euler, Group, Quaternion, Vector3 } from 'three';
import type { IUpdatable, IDisposable } from '../types';
import type { PlayerController } from '../player/PlayerController';
import { AssaultRifleViewModel } from './AssaultRifleViewModel';

export class ViewModelManager implements IUpdatable, IDisposable {
  readonly viewmodelGroup = new Group();
  private activeWeaponModel: AssaultRifleViewModel;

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

  constructor(
    private camera: Camera,
    private player: PlayerController,
  ) {
    this.activeWeaponModel = new AssaultRifleViewModel();
    this.viewmodelGroup.add(this.activeWeaponModel.group);
    this.viewmodelGroup.position.copy(this.basePos);
    this.viewmodelGroup.rotation.copy(this.baseRot);
    this.viewmodelGroup.name = 'ViewModelContainer';
    this.viewmodelGroup.userData.noCollide = true;
  }

  init(): void {
    this.camera.add(this.viewmodelGroup);
  }

  applyRecoil(): void {
    this.recoilPosOffset.z += this.viewKickBack;
    this.recoilRotOffset.x -= this.viewKickUp;

    const sideAngle = (Math.random() - 0.5) * 2 * this.viewKickSide;
    this.recoilRotOffset.y += sideAngle;
    this.recoilRotOffset.z += sideAngle * 0.5;
  }

  update(dt: number, elapsedTime: number): void {
    const state = this.player.state;
    const motorState = this.player.motor.state;

    // Smoothly recover recoil offsets
    const recoveryFactor = Math.min(1.0, dt * this.recoilRecovery);
    this.recoilPosOffset.lerp(new Vector3(0, 0, 0), recoveryFactor);
    this.recoilRotOffset.x += (0 - this.recoilRotOffset.x) * recoveryFactor;
    this.recoilRotOffset.y += (0 - this.recoilRotOffset.y) * recoveryFactor;
    this.recoilRotOffset.z += (0 - this.recoilRotOffset.z) * recoveryFactor;

    let offX = 0;
    let offY = 0;
    let offZ = 0;
    let rotX = 0;
    let rotY = 0;
    let rotZ = 0;

    if (state.isDashing) {
      // Dash: lean weapon backward briefly
      offY -= 0.06;
      offZ += 0.06;
      rotX -= 0.35;
    } else if (state.isSliding) {
      // Slide: lower weapon more, tilt slightly
      offY -= 0.12;
      rotX -= 0.15;
      rotZ += 0.15;
    } else if (state.isSprinting) {
      // Sprint: lower weapon slightly, tilt weapon backward
      offY -= 0.08;
      offZ += 0.04;
      rotX -= 0.25;
    } else if (state.isMoving && motorState.grounded) {
      // Walk: light weapon bob
      const freq = 10;
      const bobX = Math.sin(elapsedTime * freq) * 0.012;
      const bobY = Math.abs(Math.cos(elapsedTime * freq)) * 0.012;
      offX += bobX;
      offY += bobY;
      rotZ += bobX * 0.5;
    } else {
      // Idle: small breathing motion
      const breathY = Math.sin(elapsedTime * 2.5) * 0.004;
      const breathX = Math.cos(elapsedTime * 1.25) * 0.002;
      offX += breathX;
      offY += breathY;
      rotX += breathY * 0.5;
    }

    this.targetPos.set(
      this.basePos.x + offX + this.recoilPosOffset.x,
      this.basePos.y + offY + this.recoilPosOffset.y,
      this.basePos.z + offZ + this.recoilPosOffset.z,
    );

    this.targetRot.set(
      this.baseRot.x + rotX + this.recoilRotOffset.x,
      this.baseRot.y + rotY + this.recoilRotOffset.y,
      this.baseRot.z + rotZ + this.recoilRotOffset.z,
      'YXZ',
    );

    // Smooth interpolation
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
    if (this.viewmodelGroup.parent) {
      this.viewmodelGroup.parent.remove(this.viewmodelGroup);
    }
  }
}
