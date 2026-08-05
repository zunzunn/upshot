import type { IMovementState, MovementStateId } from './IMovementState';
import type { CharacterMotor } from '../CharacterMotor';
import type { MovementIntent } from '../MovementIntent';
import type { MovementContext } from '../MovementStateMachine';
import { MovementConfig } from '../MovementConfig';

export class GroundedState implements IMovementState {
  readonly id: MovementStateId = 'Grounded';
  readonly name = 'Grounded';

  enter(motor: CharacterMotor): void {
    motor.state.grounded = true;
    motor.dashAvailable = true;
    motor.isDashing = false;
    motor.isSliding = false;
    motor.isWallRunning = false;
    motor.isGrappling = false;
  }

  exit(_motor: CharacterMotor): void {
  }

  update(motor: CharacterMotor, intent: MovementIntent, dt: number, _context: MovementContext): void {
    motor.state.wishDirection.copy(intent.direction);
    motor.state.wishSpeed = intent.speed;

    if (intent.speed > 0) {
      const targetX = intent.direction.x * intent.speed;
      const targetZ = intent.direction.z * intent.speed;
      const maxDelta = MovementConfig.groundAcceleration * dt;

      const dx = targetX - motor.state.velocity.x;
      const dz = targetZ - motor.state.velocity.z;

      motor.state.velocity.x += Math.sign(dx) * Math.min(Math.abs(dx), maxDelta);
      motor.state.velocity.z += Math.sign(dz) * Math.min(Math.abs(dz), maxDelta);
    } else {
      const speed = Math.sqrt(
        motor.state.velocity.x * motor.state.velocity.x +
        motor.state.velocity.z * motor.state.velocity.z,
      );
      if (speed > 0) {
        const drop = speed * MovementConfig.groundFriction * dt;
        const newSpeed = Math.max(0, speed - drop);
        const scale = newSpeed / speed;
        motor.state.velocity.x *= scale;
        motor.state.velocity.z *= scale;
      }
    }
  }
}
