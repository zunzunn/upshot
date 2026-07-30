# Known Issues & Gotchas

## Critical

### Wall Detection False Positive at Ground

`checkWallContact` is called after every `resolve()`. If the player is standing on the ground against a wall, the solver's horizontal pass resolves the wall collision, and `checkWallContact` correctly detects the wall. This is fine as long as the motor only acts on wall detection when `!grounded`.

### Thin Wall Tunneling

If a wall is thinner than `halfWidth + 0.001` (0.301 units), the nudge check's AABB may pass through it. Walls should be ≥ 0.5 units thick.

## Moderate

### Corner Instability

When touching two walls simultaneously (corner), only one wall normal is returned (first found in +X, -X, +Z, -Z order). Wall run may "pop" between walls.

### Sprint Dropping Mid-Air

`state.isSprinting = grounded && !sliding && sprintHeld`. As soon as the player leaves the ground, `isSprinting` becomes false. This was the root cause of the wall-run-exit bug (now fixed via `forwardHeld`).

### Acceleration vs Speed Drop

The ground acceleration model uses per-axis delta caps. If the player is moving at 8 m/s and has no input, friction slows them. But when they re-apply input, acceleration must overcome the friction-first state — this can cause a perceptible "sticky" feel at low speeds.

## Minor

### Bunny Hop Timer Resets on Landing

`bunnyHopCount` resets to 0 if `groundedTimer > bunnyHopWindow` (120ms). This means landing on the ground for more than 120ms resets the combo counter. Intended behavior.

### Jump Buffer on Landing

If jump is pressed within 100ms before landing, the jump executes on landing. This can cause "double jump" feel if the player taps jump just before hitting the ground.

### No God Mode

There is no god mode implemented. The `g` key is not bound in the current code.

## Future Concerns

### CCD Requirement

Speeds above 15 m/s may tunnel through thin walls. Bunny hop can reach 16 m/s max.

### Large Scenes

O(n) broadphase will degrade with 100+ colliders.

### No Slope Support

All movement assumes flat ground (normal = (0,1,0)). Slopes and stairs are not handled.
