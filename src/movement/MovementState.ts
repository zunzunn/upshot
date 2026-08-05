import { Vector3 } from 'three';

export class MovementState {
  readonly velocity = new Vector3(0, 0, 0);
  readonly wishDirection = new Vector3(0, 0, 0);
  wishSpeed = 0;
  grounded = false;
  readonly groundNormal = new Vector3(0, 1, 0);
  canWallJump = false;
  readonly lastWallNormal = new Vector3(0, 0, 0);
  isGrappling = false;
  grappleDistance = 0;
  readonly grapplePoint = new Vector3(0, 0, 0);
  isDashing = false;
  dashAvailable = true;
  dashCooldown = 0;
  currentMovementState = 'Grounded';
}

