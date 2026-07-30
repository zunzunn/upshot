import { Group } from 'three';
import type { IUpdatable, IDisposable } from '../types';
import type { InputService } from '../input/InputService';
import { Actions } from '../input/InputActions';
import { PlayerState } from './PlayerState';
import { CharacterMotor } from '../movement/CharacterMotor';

const WALK_SPEED = 5;

export class PlayerController implements IUpdatable, IDisposable {
  readonly state = new PlayerState();
  readonly motor: CharacterMotor;

  constructor(
    private rig: Group,
    private yawPivot: Group,
    private input: InputService,
  ) {
    this.motor = new CharacterMotor(this.rig);
  }

  init(): void {
  }

  dispose(): void {
    this.motor.dispose();
  }

  update(deltaTime: number, _elapsedTime: number): void {
    const input = this.input;
    const state = this.state;
    const motor = this.motor;

    let forward = 0;
    let strafe = 0;

    if (input.isActionPressed(Actions.moveForward)) forward += 1;
    if (input.isActionPressed(Actions.moveBackward)) forward -= 1;
    if (input.isActionPressed(Actions.moveRight)) strafe += 1;
    if (input.isActionPressed(Actions.moveLeft)) strafe -= 1;

    const moving = forward !== 0 || strafe !== 0;

    state.isMoving = moving;
    state.isSprinting = moving && input.isActionPressed(Actions.sprint);
    state.isJumping = input.isActionPressed(Actions.jump);
    state.isGrounded = true;

    const yaw = this.yawPivot.rotation.y;
    motor.move(forward, strafe, yaw, WALK_SPEED, deltaTime);
  }
}
