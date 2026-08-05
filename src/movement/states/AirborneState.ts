import type { IMovementState, MovementStateId } from './IMovementState';
import type { CharacterMotor } from '../CharacterMotor';
import type { MovementIntent } from '../MovementIntent';
import type { MovementContext } from '../MovementStateMachine';
import { MovementConfig } from '../MovementConfig';

export class AirborneState implements IMovementState {
  readonly id: MovementStateId = 'Airborne';
  readonly name = 'Airborne';

  enter(motor: CharacterMotor): void {
    motor.state.grounded = false;
    motor.isWallRunning = false;
    motor.isSliding = false;
    motor.isGrappling = false;
    motor.isDashing = false;
  }

  exit(_motor: CharacterMotor): void {
  }

  update(motor: CharacterMotor, intent: MovementIntent, dt: number, _context: MovementContext): void {
    // Gravity
    motor.state.velocity.y += MovementConfig.gravity * dt;

    // Air acceleration
    motor.state.wishDirection.copy(intent.direction);
    motor.state.wishSpeed = intent.speed;

    if (intent.speed > 0) {
      const wishdir = intent.direction;
      const wishspeed = intent.speed;
      const currentSpeed = motor.state.velocity.x * wishdir.x + motor.state.velocity.z * wishdir.z;
      const addSpeed = Math.max(0, wishspeed - currentSpeed);
      const accelSpeed = Math.min(addSpeed, MovementConfig.airAcceleration * dt * wishspeed);
      motor.state.velocity.x += wishdir.x * accelSpeed;
      motor.state.velocity.z += wishdir.z * accelSpeed;
    }

    // Check transition to WallRunning
    const hSpeed = Math.sqrt(
      motor.state.velocity.x ** 2 + motor.state.velocity.z ** 2,
    );

    if (intent.jumpHeld && hSpeed >= MovementConfig.wallRunMinimumSpeed && intent.forwardHeld && motor.solver.isTouchingWall) {
      motor.stateMachine.transitionTo('WallRunning');
    }
  }
}
