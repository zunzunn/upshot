# Roadmap

## Represents Prior Discussion — Actual Progress May Differ

This doc captures the project vision discussed during earlier sessions. Not all features are implemented.

## Core Movement (Current)

| Item | Status | Notes |
|---|---|---|
| Basic movement (WASD + mouse look) | ✅ | Per-axis ground accel, Source-style air accel |
| Sprint | ✅ | 8 m/s when shift held, grounded, not sliding |
| Jump (coyote + buffer) | ✅ | 100ms coyote, 100ms buffer, impulse = 11 |
| Ground collision (y=0 plane) | ✅ | Implicit floor + mesh colliders |
| Mesh collision (AABB) | ✅ | Box colliders from scene meshes |
| Friction (multiplicative) | ✅ | 18 × speed × dt |
| Bunny hopping | ✅ | 2% gain, capped at 16 m/s |
| Slide | ✅ | 1.15× boost, 2.5 friction, 1.2s max |
| Wall detection | ✅ | AABB nudge method |
| Wall running | ✅ | 0.2× gravity, 1.2s timer, forwardHeld |
| MovementPlayground scene | ✅ | 5 build sections |

## Planned Additions

| Item | Priority | Notes |
|---|---|---|
| God mode (free-flight) | Low | Debug toggle |
| Variable jump height | Medium | Hold-to-charge or release-to-cut |
| Wall jump | Medium | Push off wall on exit |
| Ledge grabbing | Medium | Auto-grab at AABB edge |
| Dash | Low | Directional air dash with cooldown |
| Imported GLB scenes | Low | WallRunCourse, BunnyHopChallenge |
| Timer / speedrun clock | Low | Lap/segment timing |
| Checkpoint system | Low | Save/respawn at checkpoints |
| HUD | Low | Speed, state, timer display |
| Particles / sound | Low | Landing, wall run, jump effects |
