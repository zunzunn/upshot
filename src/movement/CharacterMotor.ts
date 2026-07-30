import { Group, Vector3 } from 'three';
import type { IDisposable } from '../types';
import { MovementState } from './MovementState';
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
    this.state.grounded = true;

    if (intent.speed === 0 || intent.direction.lengthSq() === 0) return;

    this.state.wishDirection.copy(intent.direction);
    this.state.wishSpeed = intent.speed;

    _desired.copy(this.rig.position).addScaledVector(intent.direction, intent.speed * dt);

    const resolved = this.solver.resolve(this.rig.position, _desired);
    this.rig.position.copy(resolved);
  }

  stop(): void {
    this.state.velocity.set(0, 0, 0);
  }
}
