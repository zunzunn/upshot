import { Vector3 } from 'three';
import type { IMovementState, MovementStateId } from './IMovementState';
import type { CharacterMotor } from '../CharacterMotor';
import type { MovementIntent } from '../MovementIntent';
import type { MovementContext } from '../MovementStateMachine';
import { MovementConfig } from '../MovementConfig';

const _eyePos = new Vector3();
const _pullDir = new Vector3();

export class GrapplingState implements IMovementState {
  readonly id: MovementStateId = 'Grappling';
  readonly name = 'Grappling';

  enter(motor: CharacterMotor): void {
    motor.isGrappling = true;
    motor.grappleTimer = 0;
    motor.state.isGrappling = true;
    motor.isWallRunning = false;
    motor.isSliding = false;
  }

  exit(motor: CharacterMotor): void {
    motor.isGrappling = false;
    motor.grappleTimer = 0;
    motor.grappleDistance = 0;
    motor.state.isGrappling = false;
    motor.state.grappleDistance = 0;
  }

  update(motor: CharacterMotor, intent: MovementIntent, dt: number, context: MovementContext): void {
    _eyePos.set(motor.rig.position.x, motor.rig.position.y + 1.8, motor.rig.position.z);
    motor.grappleTimer += dt;
    motor.grappleDistance = _eyePos.distanceTo(motor.grapplePoint);
    motor.state.grappleDistance = motor.grappleDistance;

    if (!context.isGrappleHeld || motor.grappleDistance <= 2.0 || motor.grappleTimer >= MovementConfig.grappleMaxTime) {
      motor.stateMachine.transitionTo(motor.state.grounded ? 'Grounded' : 'Airborne');
      return;
    }

    // Pulling force
    _pullDir.subVectors(motor.grapplePoint, _eyePos).normalize();
    motor.state.velocity.addScaledVector(_pullDir, MovementConfig.grapplePullForce * dt);

    // Gravity remains active
    if (!motor.state.grounded) {
      motor.state.velocity.y += MovementConfig.gravity * dt;
    }

    // Air control remains active
    if (intent.speed > 0) {
      const wishdir = intent.direction;
      const wishspeed = intent.speed;
      const currentSpeed = motor.state.velocity.x * wishdir.x + motor.state.velocity.z * wishdir.z;
      const addSpeed = Math.max(0, wishspeed - currentSpeed);
      const accelSpeed = Math.min(addSpeed, MovementConfig.airAcceleration * dt * wishspeed);
      motor.state.velocity.x += wishdir.x * accelSpeed;
      motor.state.velocity.z += wishdir.z * accelSpeed;
    }
  }
}
