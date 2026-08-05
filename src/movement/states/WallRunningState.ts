import type { IMovementState, MovementStateId } from './IMovementState';
import type { CharacterMotor } from '../CharacterMotor';
import type { MovementIntent } from '../MovementIntent';
import type { MovementContext } from '../MovementStateMachine';
import { MovementConfig } from '../MovementConfig';

export class WallRunningState implements IMovementState {
  readonly id: MovementStateId = 'WallRunning';
  readonly name = 'WallRunning';

  enter(motor: CharacterMotor): void {
    motor.isWallRunning = true;
    motor.wallRunTimer = 0;
    motor.hasWallJumpedThisRun = false;
    motor.state.grounded = false;
  }

  exit(motor: CharacterMotor): void {
    motor.isWallRunning = false;
    motor.wallRunTimer = 0;
  }

  update(motor: CharacterMotor, _intent: MovementIntent, dt: number, _context: MovementContext): void {
    motor.wallRunTimer += dt;
    const hSpeed = Math.sqrt(
      motor.state.velocity.x ** 2 + motor.state.velocity.z ** 2,
    );

    if (motor.state.grounded || !motor.solver.isTouchingWall
      || hSpeed < MovementConfig.wallRunMinimumSpeed
      || motor.wallRunTimer > MovementConfig.wallRunMaxDuration) {
      motor.stateMachine.transitionTo('Airborne');
      return;
    }

    if (motor.solver.wallNormal) {
      motor.wallNormal.copy(motor.solver.wallNormal);
    }

    // Wall run gravity
    motor.state.velocity.y += MovementConfig.gravity * MovementConfig.wallRunGravityMultiplier * dt;

    // Wall projection
    const dot = motor.state.velocity.x * motor.wallNormal.x + motor.state.velocity.z * motor.wallNormal.z;
    if (dot < 0) {
      motor.state.velocity.x -= motor.wallNormal.x * dot;
      motor.state.velocity.z -= motor.wallNormal.z * dot;
      const newHSpeed = Math.sqrt(
        motor.state.velocity.x ** 2 + motor.state.velocity.z ** 2,
      );
      if (newHSpeed > 0.0001 && hSpeed > 0) {
        const scale = hSpeed / newHSpeed;
        motor.state.velocity.x *= scale;
        motor.state.velocity.z *= scale;
      }
    }
  }
}
