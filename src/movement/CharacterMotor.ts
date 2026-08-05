import { Group, PerspectiveCamera, Vector3 } from 'three';
import type { IDisposable } from '../types';
import { MovementState } from './MovementState';
import { MovementConfig } from './MovementConfig';
import type { MovementIntent } from './MovementIntent';
import type { CollisionSolver } from '../collision/CollisionSolver';
import { MovementStateMachine } from './MovementStateMachine';

const _desired = new Vector3();
const _dashDir = new Vector3();

export class CharacterMotor implements IDisposable {
  readonly state = new MovementState();
  readonly stateMachine: MovementStateMachine;
  private _groundedTimer = 0;
  private _prevGrounded = false;
  slideDuration = 0;
  private _timeSinceLeftGround = 0;
  private _jumpBufferTimer = -1;
  isSliding = false;
  isWallRunning = false;
  isGrappling = false;
  grappleTimer = 0;
  grappleDistance = 0;
  readonly grapplePoint = new Vector3();
  isDashing = false;
  dashTimer = 0;
  dashCooldownTimer = 0;
  dashAvailable = true;
  bunnyHopCount = 0;
  wallRunTimer = 0;
  hasWallJumpedThisRun = false;
  private readonly _wallNormal = new Vector3();

  constructor(
    public rig: Group,
    public solver: CollisionSolver,
  ) {
    this.stateMachine = new MovementStateMachine(this);
  }

  dispose(): void {
    this.stopGrapple();
    this.isDashing = false;
    this.dashTimer = 0;
    this.dashCooldownTimer = 0;
    this.dashAvailable = true;
    this.state.velocity.set(0, 0, 0);
    this.state.wishDirection.set(0, 0, 0);
    this.state.wishSpeed = 0;
    this.state.grounded = false;
    this.state.groundNormal.set(0, 1, 0);
    this.isSliding = false;
    this.isWallRunning = false;
    this.slideDuration = 0;
    this.wallRunTimer = 0;
    this._timeSinceLeftGround = 0;
    this._jumpBufferTimer = -1;
  }

  dash(intent: MovementIntent, camera?: PerspectiveCamera): boolean {
    if (this.state.grounded || !this.dashAvailable || this.dashCooldownTimer > 0 || this.isDashing) {
      return false;
    }

    this.dashTimer = 0;
    this.dashAvailable = false;
    this.dashCooldownTimer = MovementConfig.dashCooldown;

    if (intent.speed > 0 && intent.direction.lengthSq() > 0.001) {
      _dashDir.copy(intent.direction).normalize();
    } else if (camera) {
      camera.getWorldDirection(_dashDir).normalize();
    } else {
      _dashDir.set(0, 0, -1);
    }

    this.state.velocity.addScaledVector(_dashDir, MovementConfig.dashForce);
    this.stateMachine.transitionTo('Dashing');
    return true;
  }

  startGrapple(point: Vector3): void {
    this.grapplePoint.copy(point);
    this.state.grapplePoint.copy(point);
    this.stateMachine.transitionTo('Grappling');
  }

  stopGrapple(): void {
    if (this.stateMachine.activeStateId === 'Grappling') {
      this.stateMachine.transitionTo(this.state.grounded ? 'Grounded' : 'Airborne');
    }
  }

  getPosition(): Vector3 {
    return this.rig.position;
  }

  setPosition(x: number, y: number, z: number): void {
    this.rig.position.set(x, y, z);
  }

  getVelocity(): Vector3 {
    return this.state.velocity;
  }

  setVelocity(x: number, y: number, z: number): void {
    this.state.velocity.set(x, y, z);
  }

  move(intent: MovementIntent, dt: number, isGrappleHeld = false): void {
    if (this.dashCooldownTimer > 0) {
      this.dashCooldownTimer = Math.max(0, this.dashCooldownTimer - dt);
    }

    this.stateMachine.update(intent, dt, { dt, isGrappleHeld });

    _desired
      .copy(this.rig.position)
      .add(new Vector3(
        this.state.velocity.x * dt,
        this.state.velocity.y * dt,
        this.state.velocity.z * dt,
      ));

    const resolved = this.solver.resolve(this.rig.position, _desired, this.isWallRunning);
    this.rig.position.copy(resolved.position);

    const shouldBufferJump = resolved.grounded && this._jumpBufferTimer >= 0 && this._jumpBufferTimer <= MovementConfig.jumpBufferTime;

    if (shouldBufferJump) {
      this._performJump();
    } else {
      this.state.velocity.y = resolved.grounded ? 0 : this.state.velocity.y;
      this.state.grounded = resolved.grounded;
    }

    if (this.state.grounded) {
      this.dashAvailable = true;
      if (this.stateMachine.activeStateId !== 'Grounded' && this.stateMachine.activeStateId !== 'Sliding') {
        this.stateMachine.transitionTo('Grounded');
      }

      if (!this._prevGrounded) {
        this._groundedTimer = 0;
      } else {
        this._groundedTimer += dt;
        if (this._groundedTimer > MovementConfig.bunnyHopWindow) {
          this.bunnyHopCount = 0;
        }
      }
      this._timeSinceLeftGround = 0;
    } else {
      this._timeSinceLeftGround += dt;
      if (this.stateMachine.activeStateId === 'Grounded' || this.stateMachine.activeStateId === 'Sliding') {
        this.stateMachine.transitionTo('Airborne');
      }
    }

    if (!this.state.grounded && this._jumpBufferTimer >= 0) {
      this._jumpBufferTimer += dt;
      if (this._jumpBufferTimer > MovementConfig.jumpBufferTime) {
        this._jumpBufferTimer = -1;
      }
    }

    this.state.canWallJump = this.isWallRunning && !this.hasWallJumpedThisRun;
    if (this.isWallRunning) {
      this.state.lastWallNormal.copy(this._wallNormal);
    }

    this.state.isDashing = this.isDashing;
    this.state.dashAvailable = this.dashAvailable;
    this.state.dashCooldown = this.dashCooldownTimer;
    this.state.currentMovementState = this.stateMachine.activeStateName;

    this._prevGrounded = this.state.grounded;
  }

  get wallNormal(): Vector3 {
    return this._wallNormal;
  }

  jump(): void {
    if (this.isWallRunning && !this.hasWallJumpedThisRun) {
      this._performWallJump();
      return;
    }

    const canCoyote = this.state.grounded || this._timeSinceLeftGround <= MovementConfig.coyoteTime;
    if (!canCoyote) {
      if (this._jumpBufferTimer < 0) {
        this._jumpBufferTimer = 0;
      }
      return;
    }
    this._performJump();
  }

  private _performWallJump(): void {
    this._jumpBufferTimer = -1;

    this.state.velocity.y = MovementConfig.jumpImpulse;

    const scale = 0.88;
    this.state.velocity.x = this.state.velocity.x * scale + this._wallNormal.x * MovementConfig.wallJumpPushForce;
    this.state.velocity.z = this.state.velocity.z * scale + this._wallNormal.z * MovementConfig.wallJumpPushForce;

    this.isWallRunning = false;
    this.wallRunTimer = 0;
    this.hasWallJumpedThisRun = true;
    this.state.canWallJump = false;
    this.state.grounded = false;
    this._timeSinceLeftGround = MovementConfig.coyoteTime + 1;
    this.stateMachine.transitionTo('Airborne');
  }

  private _performJump(): void {
    this._jumpBufferTimer = -1;

    if (this.isSliding) {
      this.isSliding = false;
      this.slideDuration = 0;
      this.state.velocity.x *= 0.925;
      this.state.velocity.z *= 0.925;
    }

    if (this._groundedTimer <= MovementConfig.bunnyHopWindow) {
      const speed = Math.sqrt(
        this.state.velocity.x ** 2 + this.state.velocity.z ** 2,
      );
      if (speed > 0) {
        const newSpeed = Math.min(
          speed * (1 + MovementConfig.bunnyHopSpeedGain),
          MovementConfig.maxBunnyHopSpeed,
        );
        const scale = newSpeed / speed;
        this.state.velocity.x *= scale;
        this.state.velocity.z *= scale;
      }
      this.bunnyHopCount++;
    }

    this.state.velocity.y = MovementConfig.jumpImpulse;
    this.state.grounded = false;
    this._timeSinceLeftGround = MovementConfig.coyoteTime + 1;
    this.stateMachine.transitionTo('Airborne');
  }

  startSlide(): void {
    const speed = Math.sqrt(
      this.state.velocity.x ** 2 + this.state.velocity.z ** 2,
    );
    if (speed > 0) {
      const newSpeed = speed * MovementConfig.slideInitialBoost;
      const scale = newSpeed / speed;
      this.state.velocity.x *= scale;
      this.state.velocity.z *= scale;
    }
    this.stateMachine.transitionTo('Sliding');
  }

  stop(): void {
    this.state.velocity.set(0, 0, 0);
  }
}
