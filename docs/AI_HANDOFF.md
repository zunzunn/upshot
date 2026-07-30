# AI Handoff Guide

## For AI Agents Modifying This Codebase

### Before Making Changes

1. **Read the relevant docs** in `docs/` before touching any system
2. **Check MovementConfig.ts** — all tuning values in one place
3. **Understand the two-layer input** — raw DOM events (InputManager → EventBus) → action queries (InputService)
4. **Jump is NOT in MovementIntent** — it's called directly via `motor.jump()` from `PlayerController`
5. **Verify collision tagging**: new meshes must set `userData.noCollide = true` if visual-only

### Common Pitfalls

#### Sprint-State Coupling

Problem: Wall running activation was tied to `intent.speed > 0`. Sprint state drops `intent.speed` from 8→5 when shift is released mid-air, causing premature wall run exit.

Fix: Use `intent.forwardHeld` (raw W key state) instead of `intent.speed`.

```typescript
// GOOD: decoupled from sprint
if (intent.forwardHeld && hSpeed >= wallRunMinimumSpeed) { ... }

// BAD: depends on sprint state
if (intent.speed > 0 && hSpeed >= wallRunMinimumSpeed) { ... }
```

#### Acceleration During Wall Run

Problem: Applying acceleration during wall run interacts with the minimum-speed exit condition. If target speed < current speed, acceleration decelerates the player → drops below minimum → exit.

Fix: No acceleration during wall run. Only remove wall-normal component.

#### Ground Mesh Tagging

Problem: If ground is a collider, `checkWallContact` may detect it as a wall (infinite XZ extent).

Fix: Tag ground meshes with `userData.noCollide = true`. Ground collision handled by solver's implicit y=0 plane.

#### Jump Through MovementIntent

Don't add `jumpPressed` to `MovementIntent`. Jump is called via `InputService.wasActionPressed(Actions.jump)` → `motor.jump()` — this gives access to coyote time and jump buffering.

### Code Style

- No comments in production code (explain via docs)
- Use descriptive variable names over comments
- State as booleans, not enums
- Frame-rate independent (multiply by dt)
- Vector operations use `THREE.Vector3` methods

### Testing Flow

1. `npm run dev` — opens browser
2. Test in MovementPlayground scene
3. Check DebugOverlay for wall detection (F3)
4. Check MovementOverlay for movement stats (F3)
5. Verify both entry AND exit conditions for state transitions
6. Release sprint mid-air during wall run — should NOT exit
7. Release W during wall run — SHOULD exit

### Architecture Notes

- `CharacterMotor` receives `CollisionSolver` in constructor — only reads `isTouchingWall` and `wallNormal`
- `CollisionSolver.resolve()` does NOT modify velocity — motor handles velocity updates
- `MovementIntent` is reused each frame (values overwritten) — do not cache
- `PlayerState` mirrors motor state, updated each frame in `PlayerController.update()`
