# Player

## PlayerController

Reads input and drives the motor. Created in `Engine.ts`:

```typescript
new PlayerController(playerRig, yawPivot, inputService, collisionSolver);
```

### update() Flow

```
1. Read forward/strafe from InputService actions
2. Set state.isMoving, state.isSprinting, state.isJumping
3. Copy jumpHeld, forwardHeld to intent
4. If grounded and sprint+crouch+speed > slideMinSpeed: startSlide()
5. If jump wasPressed: motor.jump()
6. If moving: compute camera-relative direction, set intent.direction + intent.speed
   - speed = sprintSpeed if sprinting, else walkSpeed
   - If not moving: intent.speed = 0
7. motor.move(intent, deltaTime)
8. Copy motor state to player state: isGrounded, isWallRunning
```

### PlayerState

```typescript
class PlayerState {
  isGrounded = true;
  isMoving = false;
  isJumping = false;      // true while jump key is held
  isSprinting = false;
  isSliding = false;
  isWallRunning = false;
  readonly velocity: Vector3;
}
```

## Player Rig

```
playerRig (Group, position = (0, 3, 0) initially)
 └── yawPivot (Group, position.y = 1.8)
      └── pitchPivot (Group)
           └── camera (PerspectiveCamera)
```

- Eye height = 1.8 above yawPivot origin = world feet + 1.8
- Camera: FOV 75°, near 0.1, far 1000
- Mouse look: `MouseInputManager` feeds deltas to `CameraController`
