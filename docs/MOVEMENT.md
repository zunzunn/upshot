# Movement System

## CharacterMotor

The motor processes `MovementIntent` each frame and updates `MovementState`.

### MovementIntent

```typescript
class MovementIntent {
  direction: Vector3;  // camera-relative WASD direction (normalized)
  speed: number;        // target speed (walk=5 or sprint=8, or 0 if no input)
  jumpHeld: boolean;    // true while space is held
  forwardHeld: boolean; // true while W is held
}
```

Note: `jumpPressed` is NOT in the intent — it's handled via `InputService.wasActionPressed(Actions.jump)` which calls `motor.jump()` directly.

### MovementState

```typescript
class MovementState {
  velocity: Vector3;        // current velocity in world space
  wishDirection: Vector3;   // last frame's intent direction
  wishSpeed: number;        // last frame's intent speed
  grounded: boolean;        // on ground this frame?
  groundNormal: Vector3;    // (0, 1, 0) always (no slopes)
}
```

### States

| State | Condition | Behavior |
|---|---|---|
| GROUNDED | `grounded === true` | Per-axis acceleration toward target, friction when no input |
| AIRBORNE | `!grounded && !isWallRunning` | Source-style air acceleration |
| WALL_RUNNING | `!grounded && isWallRunning` | Wall-normal removal, 0.2× gravity |

## Ground Movement

```typescript
// Per-component acceleration toward target
const maxDelta = groundAcceleration * dt;  // 35 * dt
vx += clamp(targetX - vx, -maxDelta, +maxDelta);
vz += clamp(targetZ - vz, -maxDelta, +maxDelta);
```

## Air Movement (Source-style)

```typescript
const currentSpeed = dot(velocity, wishdir);
const addSpeed = max(0, wishspeed - currentSpeed);
const accelSpeed = min(addSpeed, airAcceleration * dt * wishspeed);
velocity += wishdir * accelSpeed;
```

Air acceleration is capped at `airAcceleration * dt * wishspeed = 8 * dt * wishspeed` per frame.

## Friction (Ground Only)

```typescript
if (grounded && no input) {
  const speed = length(xz velocity);
  const drop = speed * groundFriction * dt;  // speed * 18 * dt
  const newSpeed = max(0, speed - drop);
  scale = newSpeed / speed;
  vx *= scale; vz *= scale;
}
```

Friction is multiplicative (percentage-based, not subtractive).

## Wall Run

See [WALL_RUNNING.md](./WALL_RUNNING.md).

## Jump Buffering & Coyote Time

- **Coyote time**: 100ms — player can jump within 100ms of leaving a ledge
- **Buffering**: 100ms — pressing jump within 100ms before landing executes on landing
- **Bunny hop window**: 120ms — consecutive jumps within this window grant speed bonus
- **Bunny hop gain**: 2% speed increase per hop, capped at 16 m/s

## Slide

- Activated when sprinting + crouching while grounded above `slideMinSpeed` (2.5)
- Boost: 1.15× speed on entry
- Friction: 2.5 multiplicative
- Steering: 15% of ground acceleration
- Max duration: 1.2s, exit below `slideMinSpeed`
