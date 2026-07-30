# Movement Anatomy

## Per-Frame Pipeline in CharacterMotor.move()

```
1. Compute horizontal speed from velocity
2. Wall run timer update & exit check
   - Exit if: grounded, !touchingWall, !jumpHeld, hSpeed < 7, timer > 1.2
3. Wall run activation check
   - Enter if: !wallRunning, !grounded, jumpHeld, hSpeed >= 7, forwardHeld, touchingWall
4. Copy wallNormal if wall running
5. Apply gravity to velocity.y:
   - Wall running: -30 * 0.2 * dt = -6 * dt
   - Airborne: -30 * dt
   - Grounded: no gravity (handled by grounded state)
6. Set wishDirection & wishSpeed from intent
7. Ground movement:
   a. If sliding: steering + slide friction
   b. Else if intent.speed > 0: per-axis acceleration toward target
   c. Else: multiplicative friction on XZ
8. Air movement (if !wallRunning && intent.speed > 0):
   Source-style wishdir acceleration
9. Wall run movement:
   Remove wall-normal component from XZ velocity (no acceleration)
10. Compute desired position: current + velocity * dt
11. CollisionSolver.resolve(current, desired)
12. Update rig.position from resolved position
13. Apply jump buffer: if grounded and buffer active, execute jump
14. If grounded: zero velocity.y, set grounded, track bunny hop timer
15. If !grounded: increment timeSinceLeftGround
```

## Gravity

```typescript
// Applied to velocity.y before movement
this.state.velocity.y += MovementConfig.gravity * multiplier * dt;
// gravity = -30
// normal multiplier = 1 → -30 m/s²
// wall run multiplier = 0.2 → -6 m/s²
// grounded: gravity is NOT applied (handled by grounded state)
```

## Camera-Relative Direction

Computed in `PlayerController.update()`:

```typescript
const sin = Math.sin(yawPivot.rotation.y);
const cos = Math.cos(yawPivot.rotation.y);
// Forward: (-sin, 0, -cos)   // camera forward on XZ plane
// Right:   ( cos, 0, -sin)   // camera right on XZ plane
wish = forward * forwardInput + right * strafeInput;
wish.normalize();
```

## Jump

Called via `InputService.wasActionPressed(Actions.jump)` → `motor.jump()`:

```
1. Check coyote time (100ms after leaving ground)
2. If slide: exit slide, reduce velocity by 7.5%
3. If within bunny hop window (120ms): apply 2% speed gain, increment counter
4. Set velocity.y = jumpImpulse (11)
5. Set grounded = false
```
