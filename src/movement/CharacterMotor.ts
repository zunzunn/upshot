import { Group, Vector3 } from 'three';
import type { IDisposable } from '../types';
import { MovementState } from './MovementState';
import { MovementConfig } from './MovementConfig';
import type { MovementIntent } from './MovementIntent';
import type { CollisionSolver } from '../collision/CollisionSolver';

const _desired = new Vector3();

export class CharacterMotor implements IDisposable {
  readonly state = new MovementState();

  constructor(
    private rig: Group,
    private solver: CollisionSolver,
  ) {}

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

  move(intent: MovementIntent, dt: number): void {
    if (!this.state.grounded) {
      this.state.velocity.y += MovementConfig.gravity * dt;
    }

    this.state.wishDirection.copy(intent.direction);
    this.state.wishSpeed = intent.speed;

    if (this.state.grounded) {
      if (intent.speed > 0) {
        const targetX = intent.direction.x * intent.speed;
        const targetZ = intent.direction.z * intent.speed;
        const maxDelta = MovementConfig.groundAcceleration * dt;

        const dx = targetX - this.state.velocity.x;
        const dz = targetZ - this.state.velocity.z;

        this.state.velocity.x += Math.sign(dx) * Math.min(Math.abs(dx), maxDelta);
        this.state.velocity.z += Math.sign(dz) * Math.min(Math.abs(dz), maxDelta);
      } else {
        this.state.velocity.x = 0;
        this.state.velocity.z = 0;
      }
    } else if (intent.speed > 0) {
      const targetX = intent.direction.x * intent.speed;
      const targetZ = intent.direction.z * intent.speed;
      const maxDelta = MovementConfig.airAcceleration * dt;

      const dx = targetX - this.state.velocity.x;
      const dz = targetZ - this.state.velocity.z;

      this.state.velocity.x += Math.sign(dx) * Math.min(Math.abs(dx), maxDelta);
      this.state.velocity.z += Math.sign(dz) * Math.min(Math.abs(dz), maxDelta);
    }

    _desired
      .copy(this.rig.position)
      .add(new Vector3(
        this.state.velocity.x * dt,
        this.state.velocity.y * dt,
        this.state.velocity.z * dt,
      ));

    const resolved = this.solver.resolve(this.rig.position, _desired);
    this.rig.position.copy(resolved.position);

    this.state.velocity.y = resolved.grounded ? 0 : this.state.velocity.y;
    this.state.grounded = resolved.grounded;
  }

  jump(): void {
    if (!this.state.grounded) return;
    this.state.velocity.y = MovementConfig.jumpImpulse;
    this.state.grounded = false;
  }

  stop(): void {
    this.state.velocity.set(0, 0, 0);
  }
}
