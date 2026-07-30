# Pushit — 3D Character Movement Platform

A first-person 3D platformer built with Three.js featuring momentum-based movement, wall running, bunny hopping, and AABB collision detection.

## Quick Start

```bash
npm install
npm run dev
```

WASD to move, Space to jump, Shift to sprint, C to crouch/slide.

## Docs Map

| Document | Covers |
|---|---|
| [ARCHITECTURE.md](./ARCHITECTURE.md) | System overview, module dependencies, data flow |
| [ENGINE.md](./ENGINE.md) | Initialization, game loop, player rig |
| [SCENES.md](./SCENES.md) | Scene base class, lifecycle, how to add a scene |
| [MOVEMENT.md](./MOVEMENT.md) | Movement intent, state, ground/air/wall-run movement |
| [MOVEMENT_ANATOMY.md](./MOVEMENT_ANATOMY.md) | Per-frame pipeline, math details |
| [COLLISION.md](./COLLISION.md) | CollisionWorld, AABB registration, broadphase |
| [COLLISION_SOLVER.md](./COLLISION_SOLVER.md) | Resolve algorithm, ground detection |
| [WALL_DETECTION.md](./WALL_DETECTION.md) | checkWallContact algorithm, nudge method |
| [WALL_RUNNING.md](./WALL_RUNNING.md) | Activation, movement, gravity, exit conditions |
| [PLAYER.md](./PLAYER.md) | PlayerController, PlayerState, rig structure |
| [INPUT.md](./INPUT.md) | Two-layer input, actions, bindings |
| [STATE_MANAGEMENT.md](./STATE_MANAGEMENT.md) | State fields, ownership, read/write patterns |
| [CONFIGURATION.md](./CONFIGURATION.md) | All tuning constants with values |
| [DEBUG.md](./DEBUG.md) | DebugOverlay, MovementOverlay, F3 toggle |
| [TEST_SCENES.md](./TEST_SCENES.md) | Scene system, how to add scenes |
| [MOVEMENT_PLAYGROUND.md](./MOVEMENT_PLAYGROUND.md) | MovementPlayground layout, sections, collision setup |
| [ROADMAP.md](./ROADMAP.md) | Implemented features, planned additions |
| [AI_HANDOFF.md](./AI_HANDOFF.md) | Guidelines for AI agents modifying this codebase |
| [DESIGN_DECISIONS.md](./DESIGN_DECISIONS.md) | Key trade-offs and rationale for each subsystem |
| [PERFORMANCE.md](./PERFORMANCE.md) | Performance profile, bottlenecks, optimizations |
| [KNOWN_ISSUES.md](./KNOWN_ISSUES.md) | Known bugs, edge cases, subtle interactions |
