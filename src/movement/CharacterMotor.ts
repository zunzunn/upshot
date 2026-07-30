import { Group, Vector3 } from 'three';
import type { IDisposable } from '../types';
import { MovementState } from './MovementState';

const _wish = new Vector3();
const _right = new Vector3();

export class CharacterMotor implements IDisposable {
  readonly state = new MovementState();

  constructor(private rig: Group) {}

  dispose(): void {
    this.state.velocity.set(0, 0, 0);
    this.state.wishDirection.set(0, 0, 0);
    this.state.wishSpeed = 0;
    this.state.grounded = false;
    this.state.groundNormal.set(0, 1, 0);
  }

  getPosition(): Vector3 {
    return this.rig.position;
  }

  setPosition(x: number, y: number, z: number): void {
    this.rig.position.set(x, y, z);
  }

  getVelocity(): Vector3 {
    return this.state.velocity;
  }

  setVelocity(x: number, y: number, z: number): void {
    this.state.velocity.set(x, y, z);
  }

  move(forward: number, strafe: number, yaw: number, speed: number, dt: number): void {
    this.state.grounded = true;

    if (forward === 0 && strafe === 0) return;

    const sin = Math.sin(yaw);
    const cos = Math.cos(yaw);

    _wish.set(-sin, 0, -cos).multiplyScalar(forward);
    _right.set(cos, 0, -sin);
    _wish.addScaledVector(_right, strafe);

    if (_wish.lengthSq() > 0) {
      _wish.normalize();
    }

    this.state.wishDirection.copy(_wish);
    this.state.wishSpeed = speed;

    this.rig.position.addScaledVector(_wish, speed * dt);
  }

  stop(): void {
    this.state.velocity.set(0, 0, 0);
  }
}
