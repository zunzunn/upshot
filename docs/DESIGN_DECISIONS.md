# Design Decisions

## Per-Axis Ground Acceleration (not speed-scalar)

**Decision**: Ground acceleration applies a delta cap per XZ component independently, not a scalar on speed.

```typescript
const maxDelta = groundAcceleration * dt; // 35 * dt
vx += clamp(targetX - vx, -maxDelta, +maxDelta);
vz += clamp(targetZ - vz, -maxDelta, +maxDelta);
```

**Rationale**: Allows independent control of each axis. The player can change direction instantly within the delta cap rather than blending toward a target speed vector.

**Trade-off**: Diagonal movement is faster than cardinal (1.41×) since the same delta cap applies per axis.

## Source-Style Air Acceleration

**Decision**: Use `wishdir` projection with acceleration cap.

```typescript
const addSpeed = max(0, wishspeed - dot(velocity, wishdir));
const accelSpeed = min(addSpeed, airAcceleration * dt * wishspeed);
```

**Rationale**: Gives smooth air control without instant direction changes. The player can gain speed by matching wish direction to velocity, or lose speed by fighting it.

## Multiplicative Ground Friction

**Decision**: Friction removes a percentage of current speed per second.

```typescript
const drop = speed * groundFriction * dt; // speed * 18 * dt
```

**Rationale**: Percentage-based friction naturally scales with speed — faster movement is harder to stop, giving more responsive feel at low speeds.

## Jump Impulse + Coyote Time + Buffer

**Decision**: Three features working together — instant velocity impulse, 100ms coyote, 100ms buffer.

**Rationale**: Makes jumping feel responsive and forgiving. Coyote time and jump buffering are standard in modern platformers to prevent "I pressed jump but it didn't work" frustration.

## Bunny Hop Speed Gain

**Decision**: 2% speed increase per bunny hop (chain jumps within 120ms), capped at 16 m/s.

**Rationale**: Rewards skilled players with speed. The cap prevents infinite acceleration.

## No `jumpPressed` in MovementIntent

**Decision**: Jump is called directly on the motor via `InputService.wasActionPressed()`, not through the intent.

**Rationale**: Jump is an edge-triggered action that needs to call a specific method (`motor.jump()`), not a state to blend. Mixing it with held-state intent would require extra frame-tracking.

## Slide as Motor State

**Decision**: Slide lives on `CharacterMotor.isSliding`, not in `PlayerState`.

**Rationale**: Slide modifies movement behavior directly. `PlayerState.isSliding` mirrors it for UI purposes.

## Separate Horizontal/Vertical Collision Resolution

**Decision**: Resolve Y first, then X, then Z sequentially.

**Rationale**: Prevents diagonal artifacts. Jumping into a wall resolves correctly — Y movement is blocked by ceiling while XZ movement slides along the wall.

## Wall Detection Uses AABB Nudge

**Decision**: Nudge AABB by halfWidth + 0.001 in each axis, test for overlap.

**Rationale**: Simple and reliable for axis-aligned walls. No need for raycasting or swept tests.

## forwardHeld for Wall Run Activation

**Decision**: Wall run requires `forwardHeld` (W key), not `speed > 0`.

**Rationale**: `intent.speed` depends on sprint state. Releasing shift mid-air drops `speed` from 8 to 5, which prematurely exits wall run if that's the activation check. `forwardHeld` is sprint-independent.

## No Acceleration During Wall Run

**Decision**: Only remove wall-normal velocity component; no forward thrust.

**Rationale**: Adding acceleration during wall run interacts with the minimum-speed exit condition, causing instability. Player maintains entry speed.

## 0.2× Gravity During Wall Run

**Decision**: `wallRunGravityMultiplier = 0.2`, effective gravity = -6 m/s².

**Rationale**: Slow descent along the wall gives enough time to traverse the corridor. Tuned for 50-unit-long corridor with 6-unit width.
