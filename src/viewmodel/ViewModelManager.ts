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

  update(dt: number, elapsedTime: number): void {
    const state = this.player.state;
    const motorState = this.player.motor.state;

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
      this.basePos.x + offX,
      this.basePos.y + offY,
      this.basePos.z + offZ,
    );

    this.targetRot.set(
      this.baseRot.x + rotX,
      this.baseRot.y + rotY,
      this.baseRot.z + rotZ,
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
