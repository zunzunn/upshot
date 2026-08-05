import type { CharacterMotor } from '../CharacterMotor';
import type { MovementIntent } from '../MovementIntent';
import type { MovementContext } from '../MovementStateMachine';

export type MovementStateId =
  | 'Grounded'
  | 'Airborne'
  | 'Sliding'
  | 'WallRunning'
  | 'Grappling'
  | 'Dashing';

export interface IMovementState {
  readonly id: MovementStateId;
  readonly name: string;
  enter(motor: CharacterMotor): void;
  exit(motor: CharacterMotor): void;
  update(motor: CharacterMotor, intent: MovementIntent, dt: number, context: MovementContext): void;
}
