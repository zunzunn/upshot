import { Vector3 } from 'three';

export class PlayerState {
  isGrounded = true;
  isMoving = false;
  isJumping = false;
  isSprinting = false;
  isSliding = false;
  isWallRunning = false;
  canWallJump = false;
  isGrappling = false;
  grappleDistance = 0;
  isDashing = false;
  dashAvailable = true;
  dashCooldown = 0;
  currentMovementState = 'Grounded';
  readonly lastWallNormal = new Vector3(0, 0, 0);
  readonly velocity = new Vector3(0, 0, 0);
}
