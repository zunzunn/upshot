import { PerspectiveCamera, Quaternion, Vector3 } from 'three';
import { EventBus } from '../core/EventBus';
import type { IDisposable } from '../types';

const Y_AXIS = new Vector3(0, 1, 0);
const X_AXIS = new Vector3(1, 0, 0);
const _qYaw = new Quaternion();
const _qPitch = new Quaternion();
const _qResult = new Quaternion();

export class CameraController implements IDisposable {
  public sensitivity = 0.002;
  private yaw = 0;
  private pitch = 0;
  private handleMove: (data: { deltaX: number; deltaY: number }) => void;

  constructor(private camera: PerspectiveCamera) {
    this.handleMove = this.onMouseMove.bind(this);
  }

  init(): void {
    EventBus.getInstance().on('mouse:moved', this.handleMove);
  }

  dispose(): void {
    EventBus.getInstance().off('mouse:moved', this.handleMove);
  }

  private onMouseMove({ deltaX, deltaY }: { deltaX: number; deltaY: number }): void {
    this.yaw -= deltaX * this.sensitivity;
    this.pitch -= deltaY * this.sensitivity;

    const maxPitch = Math.PI / 180 * 89;
    this.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.pitch));

    _qYaw.setFromAxisAngle(Y_AXIS, this.yaw);
    _qPitch.setFromAxisAngle(X_AXIS, this.pitch);
    _qResult.multiplyQuaternions(_qYaw, _qPitch);
    this.camera.quaternion.copy(_qResult);
  }
}
