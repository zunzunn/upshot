import { Object3D } from 'three';
import { EventBus } from '../core/EventBus';
import type { IDisposable } from '../types';

export class CameraController implements IDisposable {
  public sensitivity = 0.002;
  private yaw = 0;
  private pitch = 0;

  constructor(
    private yawPivot: Object3D,
    private pitchPivot: Object3D,
  ) {}

  init(initialYaw = 0, initialPitch = 0): void {
    this.yaw = initialYaw;
    this.pitch = initialPitch;
    this.yawPivot.rotation.y = this.yaw;
    this.pitchPivot.rotation.x = this.pitch;

    EventBus.getInstance().on('mouse:moved', this.onMouseMove);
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
