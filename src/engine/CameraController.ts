import { Object3D, PerspectiveCamera } from 'three';
import { EventBus } from '../core/EventBus';
import type { IDisposable, IUpdatable } from '../types';
import type { PlayerController } from '../player/PlayerController';

export class CameraController implements IUpdatable, IDisposable {
  public sensitivity = 0.002;
  private yaw = 0;
  private pitch = 0;
  private currentFov = 75;
  private currentRoll = 0;
  private landingBobOffset = 0;
  private prevGrounded = true;

  constructor(
    private yawPivot: Object3D,
    private pitchPivot: Object3D,
    private camera?: PerspectiveCamera,
    private player?: PlayerController,
  ) {}

  init(initialYaw = 0, initialPitch = 0): void {
    this.yaw = initialYaw;
    this.pitch = initialPitch;
    this.yawPivot.rotation.y = this.yaw;
    this.pitchPivot.rotation.x = this.pitch;

    if (this.camera) {
      this.currentFov = this.camera.fov;
    }

    EventBus.getInstance().on('mouse:moved', this.onMouseMove);
  }

  update(dt: number, _elapsedTime?: number): void {
    if (!this.camera || !this.player) return;

    // 1. Dynamic FOV
    let targetFov = 75;
    if (this.player.state.isSliding) {
      targetFov = 86;
    } else if (this.player.state.isWallRunning) {
      targetFov = 84;
    } else if (this.player.state.isSprinting && this.player.state.isMoving) {
      targetFov = 82;
    }

    const fovSpeed = 10;
    this.currentFov += (targetFov - this.currentFov) * (1 - Math.exp(-fovSpeed * dt));
    if (Math.abs(this.camera.fov - this.currentFov) > 0.001) {
      this.camera.fov = this.currentFov;
      this.camera.updateProjectionMatrix();
    }

    // 2. Wall Run Roll
    let targetRoll = 0;
    if (this.player.state.isWallRunning) {
      const yaw = this.yawPivot.rotation.y;
      const rightX = Math.cos(yaw);
      const rightZ = -Math.sin(yaw);
      const wallN = this.player.motor.wallNormal;
      const dot = rightX * wallN.x + rightZ * wallN.z;
      const rollRad = (10 * Math.PI) / 180;
      targetRoll = dot > 0 ? -rollRad : rollRad;
    }

    const rollSpeed = 8;
    this.currentRoll += (targetRoll - this.currentRoll) * (1 - Math.exp(-rollSpeed * dt));
    this.camera.rotation.z = this.currentRoll;

    // 3. Landing Bob
    const isGrounded = this.player.state.isGrounded;
    if (!this.prevGrounded && isGrounded) {
      this.landingBobOffset = -0.15;
    }
    this.prevGrounded = isGrounded;

    const bobSpeed = 12;
    this.landingBobOffset += (0 - this.landingBobOffset) * (1 - Math.exp(-bobSpeed * dt));
    this.camera.position.y = this.landingBobOffset;
  }

  dispose(): void {
    EventBus.getInstance().off('mouse:moved', this.onMouseMove);
  }

  private onMouseMove = ({ deltaX, deltaY }: { deltaX: number; deltaY: number }): void => {
    this.yaw -= deltaX * this.sensitivity;
    this.pitch -= deltaY * this.sensitivity;

    const maxPitch = (Math.PI / 180) * 89;
    this.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.pitch));

    this.yawPivot.rotation.y = this.yaw;
    this.pitchPivot.rotation.x = this.pitch;
  };
}
