import { Group, PerspectiveCamera, Vector3 } from 'three';
import type { IDisposable } from '../types';
import { MovementState } from './MovementState';
import { MovementConfig } from './MovementConfig';
import type { MovementIntent } from './MovementIntent';
import type { CollisionSolver } from '../collision/CollisionSolver';

const _desired = new Vector3();
const _pullDir = new Vector3();
const _eyePos = new Vector3();
const _dashDir = new Vector3();

export class CharacterMotor implements IDisposable {
  readonly state = new MovementState();
  private _groundedTimer = 0;
  private _prevGrounded = false;
  private _slideDuration = 0;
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
  private hasWallJumpedThisRun = false;
  private readonly _wallNormal = new Vector3();

  constructor(
    private rig: Group,
    private solver: CollisionSolver,
  ) {}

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
    this._slideDuration = 0;
    this.wallRunTimer = 0;
    this._timeSinceLeftGround = 0;
    this._jumpBufferTimer = -1;
  }

  dash(intent: MovementIntent, camera?: PerspectiveCamera): boolean {
    if (this.state.grounded || !this.dashAvailable || this.dashCooldownTimer > 0 || this.isDashing) {
      return false;
    }

    this.isDashing = true;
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
    return true;
  }

  startGrapple(point: Vector3): void {
    this.isGrappling = true;
    this.grappleTimer = 0;
    this.grapplePoint.copy(point);
    this.isWallRunning = false;
    this.isSliding = false;
    this.state.isGrappling = true;
    this.state.grapplePoint.copy(point);
  }

  stopGrapple(): void {
    this.isGrappling = false;
    this.grappleTimer = 0;
    this.grappleDistance = 0;
    this.state.isGrappling = false;
    this.state.grappleDistance = 0;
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

    if (this.isDashing) {
      this.dashTimer += dt;
      if (this.dashTimer >= MovementConfig.dashDuration) {
        this.isDashing = false;
      }
    }

    if (this.isGrappling) {
      _eyePos.set(this.rig.position.x, this.rig.position.y + 1.8, this.rig.position.z);
      this.grappleTimer += dt;
      this.grappleDistance = _eyePos.distanceTo(this.grapplePoint);
      this.state.grappleDistance = this.grappleDistance;

      if (!isGrappleHeld || this.grappleDistance <= 2.0 || this.grappleTimer >= MovementConfig.grappleMaxTime) {
        this.stopGrapple();
      } else {
        _pullDir.subVectors(this.grapplePoint, _eyePos).normalize();
        this.state.velocity.addScaledVector(_pullDir, MovementConfig.grapplePullForce * dt);
      }
    }

    const hSpeed = Math.sqrt(
      this.state.velocity.x ** 2 + this.state.velocity.z ** 2,
    );

    if (this.isWallRunning) {
      this.wallRunTimer += dt;

      if (this.state.grounded || !this.solver.isTouchingWall
        || hSpeed < MovementConfig.wallRunMinimumSpeed
        || this.wallRunTimer > MovementConfig.wallRunMaxDuration) {
        this.isWallRunning = false;
        this.wallRunTimer = 0;
      }
    }

    if (!this.isWallRunning && !this.state.grounded && intent.jumpHeld
      && hSpeed >= MovementConfig.wallRunMinimumSpeed && intent.forwardHeld && this.solver.isTouchingWall) {
      this.isWallRunning = true;
      this.hasWallJumpedThisRun = false;
    }

    if (this.isWallRunning && this.solver.wallNormal) {
      this._wallNormal.copy(this.solver.wallNormal);
    }

    if (this.isDashing) {
      // Gravity ignored during dash
    } else if (this.isWallRunning) {
      this.state.velocity.y += MovementConfig.gravity * MovementConfig.wallRunGravityMultiplier * dt;
    } else if (!this.state.grounded) {
      this.state.velocity.y += MovementConfig.gravity * dt;
    }

    this.state.wishDirection.copy(intent.direction);
    this.state.wishSpeed = intent.speed;

    if (this.state.grounded) {
      if (this.isSliding) {
        this._slideDuration += dt;
      }

      if (this.isSliding) {
        const hSpeed = Math.sqrt(
          this.state.velocity.x ** 2 + this.state.velocity.z ** 2,
        );

        if (hSpeed < MovementConfig.slideMinSpeed || this._slideDuration > MovementConfig.slideMaxDuration) {
          this.isSliding = false;
          this._slideDuration = 0;
        } else {
          if (intent.speed > 0 && hSpeed > 0.01) {
            const steerForce = MovementConfig.groundAcceleration * 0.15 * dt;
            this.state.velocity.x += intent.direction.x * steerForce;
            this.state.velocity.z += intent.direction.z * steerForce;
            const newHSpeed = Math.sqrt(
              this.state.velocity.x ** 2 + this.state.velocity.z ** 2,
            );
            if (newHSpeed > 0.01) {
              const scale = hSpeed / newHSpeed;
              this.state.velocity.x *= scale;
              this.state.velocity.z *= scale;
            }
          }

          if (hSpeed > 0) {
            const drop = MovementConfig.slideFriction * dt;
            const newSpeed = Math.max(0, hSpeed - drop);
            const scale = newSpeed / hSpeed;
            this.state.velocity.x *= scale;
            this.state.velocity.z *= scale;
          }
        }
      } else if (intent.speed > 0) {
        const targetX = intent.direction.x * intent.speed;
        const targetZ = intent.direction.z * intent.speed;
        const maxDelta = MovementConfig.groundAcceleration * dt;

        const dx = targetX - this.state.velocity.x;
        const dz = targetZ - this.state.velocity.z;

        this.state.velocity.x += Math.sign(dx) * Math.min(Math.abs(dx), maxDelta);
        this.state.velocity.z += Math.sign(dz) * Math.min(Math.abs(dz), maxDelta);
      } else {
        const speed = Math.sqrt(
          this.state.velocity.x * this.state.velocity.x +
          this.state.velocity.z * this.state.velocity.z,
        );
        if (speed > 0) {
          const drop = speed * MovementConfig.groundFriction * dt;
          const newSpeed = Math.max(0, speed - drop);
          const scale = newSpeed / speed;
          this.state.velocity.x *= scale;
          this.state.velocity.z *= scale;
        }
      }
    } else if (this.isWallRunning) {
      const hSpeed = Math.sqrt(
        this.state.velocity.x ** 2 + this.state.velocity.z ** 2,
      );
      const dot = this.state.velocity.x * this._wallNormal.x + this.state.velocity.z * this._wallNormal.z;
      if (dot < 0) {
        this.state.velocity.x -= this._wallNormal.x * dot;
        this.state.velocity.z -= this._wallNormal.z * dot;
        const newHSpeed = Math.sqrt(
          this.state.velocity.x ** 2 + this.state.velocity.z ** 2,
        );
        if (newHSpeed > 0.0001 && hSpeed > 0) {
          const scale = hSpeed / newHSpeed;
          this.state.velocity.x *= scale;
          this.state.velocity.z *= scale;
        }
      }
    } else if (intent.speed > 0) {
      const wishdir = intent.direction;
      const wishspeed = intent.speed;
      const currentSpeed = this.state.velocity.x * wishdir.x + this.state.velocity.z * wishdir.z;
      const addSpeed = Math.max(0, wishspeed - currentSpeed);
      const accelSpeed = Math.min(addSpeed, MovementConfig.airAcceleration * dt * wishspeed);
      this.state.velocity.x += wishdir.x * accelSpeed;
      this.state.velocity.z += wishdir.z * accelSpeed;
    }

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
      if (this.isDashing) {
        this.isDashing = false;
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
  }

  private _performJump(): void {
    this._jumpBufferTimer = -1;

    if (this.isSliding) {
      this.isSliding = false;
      this._slideDuration = 0;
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
  }

  startSlide(): void {
    this.isSliding = true;
    this._slideDuration = 0;

    const speed = Math.sqrt(
      this.state.velocity.x ** 2 + this.state.velocity.z ** 2,
    );
    if (speed > 0) {
      const newSpeed = speed * MovementConfig.slideInitialBoost;
      const scale = newSpeed / speed;
      this.state.velocity.x *= scale;
      this.state.velocity.z *= scale;
    }
  }

  stop(): void {
    this.state.velocity.set(0, 0, 0);
  }
}
