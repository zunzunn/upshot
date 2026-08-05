import type { IMovementState, MovementStateId } from './IMovementState';
import type { CharacterMotor } from '../CharacterMotor';
import type { MovementIntent } from '../MovementIntent';
import type { MovementContext } from '../MovementStateMachine';
import { MovementConfig } from '../MovementConfig';

export class SlidingState implements IMovementState {
  readonly id: MovementStateId = 'Sliding';
  readonly name = 'Sliding';

  enter(motor: CharacterMotor): void {
    motor.isSliding = true;
    motor.slideDuration = 0;
    motor.state.grounded = true;
  }

  exit(motor: CharacterMotor): void {
    motor.isSliding = false;
    motor.slideDuration = 0;
  }

  update(motor: CharacterMotor, intent: MovementIntent, dt: number, _context: MovementContext): void {
    motor.slideDuration += dt;
    const hSpeed = Math.sqrt(
      motor.state.velocity.x ** 2 + motor.state.velocity.z ** 2,
    );

    if (hSpeed < MovementConfig.slideMinSpeed || motor.slideDuration > MovementConfig.slideMaxDuration) {
      motor.stateMachine.transitionTo('Grounded');
      return;
    }

    if (intent.speed > 0 && hSpeed > 0.01) {
      const steerForce = MovementConfig.groundAcceleration * 0.15 * dt;
      motor.state.velocity.x += intent.direction.x * steerForce;
      motor.state.velocity.z += intent.direction.z * steerForce;
      const newHSpeed = Math.sqrt(
        motor.state.velocity.x ** 2 + motor.state.velocity.z ** 2,
      );
      if (newHSpeed > 0.01) {
        const scale = hSpeed / newHSpeed;
        motor.state.velocity.x *= scale;
        motor.state.velocity.z *= scale;
      }
    }

    if (hSpeed > 0) {
      const drop = MovementConfig.slideFriction * dt;
      const newSpeed = Math.max(0, hSpeed - drop);
      const scale = newSpeed / hSpeed;
      motor.state.velocity.x *= scale;
      motor.state.velocity.z *= scale;
    }
  }
}
