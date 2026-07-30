import { Group } from 'three';
import type { IUpdatable, IDisposable } from '../types';
import type { InputService } from '../input/InputService';
import { Actions } from '../input/InputActions';
import { PlayerState } from './PlayerState';
import { PlayerConfig } from './PlayerConfig';

export class PlayerController implements IUpdatable, IDisposable {
  readonly state = new PlayerState();

  constructor(
    private rig: Group,
    private input: InputService,
  ) {}

  init(): void {
  }

  dispose(): void {
  }

  update(_deltaTime: number, _elapsedTime: number): void {
    const input = this.input;
    const state = this.state;

    const moving = input.isActionPressed(Actions.moveForward)
      || input.isActionPressed(Actions.moveBackward)
      || input.isActionPressed(Actions.moveLeft)
      || input.isActionPressed(Actions.moveRight);

    state.isMoving = moving;
    state.isSprinting = moving && input.isActionPressed(Actions.sprint);
    state.isJumping = input.isActionPressed(Actions.jump);
    state.isGrounded = true;
  }
}
