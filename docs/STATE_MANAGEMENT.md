# State Management

## PlayerState

```typescript
class PlayerState {
  isGrounded = true;      // on ground this frame
  isMoving = false;       // WASD input active
  isJumping = false;      // jump key held
  isSprinting = false;    // sprinting (grounded, shift held, not sliding)
  isSliding = false;      // sliding (mirrors motor.isSliding)
  isWallRunning = false;  // wall running (mirrors motor.isWallRunning)
  readonly velocity: Vector3;  // mirrors motor.state.velocity
}
```

## MovementState

```typescript
class MovementState {
  readonly velocity: Vector3;
  readonly wishDirection: Vector3;  // last movement intent direction
  wishSpeed: number;                // last movement intent speed
  grounded: boolean;                // on ground this frame (solver result)
  readonly groundNormal: Vector3;   // always (0, 1, 0)
}
```

## State Writes

| Field | Written By | Read By |
|---|---|---|
| `PlayerState.isMoving` | PlayerController | MovementOverlay |
| `PlayerState.isSprinting` | PlayerController | MovementOverlay |
| `PlayerState.isJumping` | PlayerController | — |
| `PlayerState.isSliding` | PlayerController | MovementOverlay |
| `PlayerState.isGrounded` | PlayerController (from motor) | MovementOverlay |
| `PlayerState.isWallRunning` | PlayerController (from motor) | MovementOverlay |
| `PlayerState.velocity` | Motor (copied by reference) | MovementOverlay |
| `MovementState.velocity` | CharacterMotor | CollisionSolver (via position) |
| `MovementState.grounded` | CollisionSolver (via resolve) | Motor |
| `MovementState.wishDirection` | CharacterMotor | — |
| `MovementState.wishSpeed` | CharacterMotor | — |
| `solver.isTouchingWall` | CollisionSolver | Motor, DebugOverlay |
| `solver.wallNormal` | CollisionSolver | Motor, DebugOverlay |

## Ownership

- `CharacterMotor` is the source of truth for velocity
- `PlayerState` mirrors motor state (updated each frame)
- `CollisionSolver` is stateless between frames except `isTouchingWall`/`wallNormal`
