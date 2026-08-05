import type { IMovementState, MovementStateId } from './IMovementState';
import type { CharacterMotor } from '../CharacterMotor';
import type { MovementIntent } from '../MovementIntent';
import type { MovementContext } from '../MovementStateMachine';
import { MovementConfig } from '../MovementConfig';

export class DashingState implements IMovementState {
  readonly id: MovementStateId = 'Dashing';
  readonly name = 'Dashing';

  enter(motor: CharacterMotor): void {
    motor.isDashing = true;
    motor.dashTimer = 0;
    motor.state.isDashing = true;
  }

  exit(motor: CharacterMotor): void {
    motor.isDashing = false;
    motor.state.isDashing = false;
  }

  update(motor: CharacterMotor, _intent: MovementIntent, dt: number, _context: MovementContext): void {
    motor.dashTimer += dt;
    if (motor.dashTimer >= MovementConfig.dashDuration) {
      motor.stateMachine.transitionTo(motor.state.grounded ? 'Grounded' : 'Airborne');
      return;
    }
    // Gravity ignored during dash
  }
}
