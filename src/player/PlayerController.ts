import { Group, Mesh, Object3D, PerspectiveCamera, Raycaster, Scene, Vector3 } from 'three';
import type { IUpdatable, IDisposable } from '../types';
import type { InputService } from '../input/InputService';
import { Actions } from '../input/InputActions';
import { PlayerState } from './PlayerState';
import { CharacterMotor } from '../movement/CharacterMotor';
import { MovementIntent } from '../movement/MovementIntent';
import { MovementConfig } from '../movement/MovementConfig';
import type { CollisionSolver } from '../collision/CollisionSolver';

import type { WeaponManager } from '../weapons/WeaponManager';

const _wish = new Vector3();
const _right = new Vector3();
const _cameraPos = new Vector3();
const _cameraDir = new Vector3();

export class PlayerController implements IUpdatable, IDisposable {
  readonly state = new PlayerState();
  readonly motor: CharacterMotor;
  private readonly intent = new MovementIntent();
  private readonly raycaster = new Raycaster();

  constructor(
    private rig: Group,
    private yawPivot: Group,
    private input: InputService,
    solver: CollisionSolver,
    private camera?: PerspectiveCamera,
    private scene?: Scene,
    private weaponManager?: WeaponManager,
  ) {
    this.motor = new CharacterMotor(this.rig, solver);
  }

  init(): void {
  }

  dispose(): void {
    this.motor.dispose();
  }

  private tryStartGrapple(): void {
    if (!this.camera || !this.scene) return;

    this.camera.getWorldPosition(_cameraPos);
    this.camera.getWorldDirection(_cameraDir);

    this.raycaster.set(_cameraPos, _cameraDir);
    this.raycaster.far = MovementConfig.grappleRange;

    const intersects = this.raycaster.intersectObjects(this.scene.children, true);

    for (const hit of intersects) {
      if (hit.object instanceof Mesh) {
        let parent: Object3D | null = hit.object;
        let isPlayer = false;
        while (parent) {
          if (parent === this.rig || parent.userData.isPlayer) {
            isPlayer = true;
            break;
          }
          parent = parent.parent;
        }

        if (!isPlayer) {
          this.motor.startGrapple(hit.point);
          break;
        }
      }
    }
  }

  update(deltaTime: number, elapsedTime: number): void {
    const input = this.input;
    const state = this.state;
    const intent = this.intent;

    const fireHeld = input.isActionPressed(Actions.fire);
    const firePressed = input.wasActionPressed(Actions.fire);
    const reloadPressed = input.wasActionPressed(Actions.reload);

    if (this.weaponManager) {
      this.weaponManager.update(deltaTime, elapsedTime, {
        camera: this.camera,
        scene: this.scene,
        fireHeld,
        firePressed,
        reloadPressed,
      });
    }

    const grappleHeld = input.isActionPressed(Actions.grapple);

    if (input.wasActionPressed(Actions.grapple) && !this.motor.isGrappling) {
      this.tryStartGrapple();
    }

    let forward = 0;
    let strafe = 0;

    if (input.isActionPressed(Actions.moveForward)) forward += 1;
    if (input.isActionPressed(Actions.moveBackward)) forward -= 1;
    if (input.isActionPressed(Actions.moveRight)) strafe += 1;
    if (input.isActionPressed(Actions.moveLeft)) strafe -= 1;

    const moving = forward !== 0 || strafe !== 0;

    state.isMoving = moving;
    state.isSprinting = state.isGrounded && !this.motor.isSliding && input.isActionPressed(Actions.sprint);
    state.isJumping = input.isActionPressed(Actions.jump);
    intent.jumpHeld = state.isJumping;
    intent.forwardHeld = forward > 0;
    if (this.motor.state.grounded) {
      const hSpeed = Math.sqrt(
        this.motor.state.velocity.x ** 2 + this.motor.state.velocity.z ** 2,
      );
      if (!this.motor.isSliding && input.isActionPressed(Actions.sprint) && input.isActionPressed(Actions.crouch) && hSpeed > MovementConfig.slideMinSpeed) {
        this.motor.startSlide();
      }
    }

    state.isSliding = this.motor.isSliding;
    state.isGrounded = this.motor.state.grounded;

    if (input.wasActionPressed(Actions.jump)) {
      this.motor.jump();
    }

    if (!state.isGrounded && (input.wasActionPressed(Actions.dash) || input.wasActionPressed(Actions.sprint))) {
      this.motor.dash(intent, this.camera);
    }

    if (moving) {
      const yaw = this.yawPivot.rotation.y;
      const sin = Math.sin(yaw);
      const cos = Math.cos(yaw);

      _wish.set(-sin, 0, -cos).multiplyScalar(forward);
      _right.set(cos, 0, -sin);
      _wish.addScaledVector(_right, strafe);
      _wish.normalize();

      intent.direction.copy(_wish);
      intent.speed = state.isSprinting ? MovementConfig.sprintSpeed : MovementConfig.walkSpeed;
    } else {
      intent.speed = 0;
    }

    this.motor.move(intent, deltaTime, grappleHeld);
    state.isWallRunning = this.motor.isWallRunning;
    state.canWallJump = this.motor.state.canWallJump;
    state.isGrappling = this.motor.isGrappling;
    state.grappleDistance = this.motor.grappleDistance;
    state.isDashing = this.motor.isDashing;
    state.dashAvailable = this.motor.dashAvailable;
    state.dashCooldown = this.motor.dashCooldownTimer;
    state.currentMovementState = this.motor.state.currentMovementState;
    if (this.motor.isWallRunning) {
      state.lastWallNormal.copy(this.motor.wallNormal);
    }
  }
}
