# Architecture

## Module Overview

```
Engine
 ├── Renderer           — WebGL rendering
 ├── SceneManager       — Scene lifecycle (singleton)
 ├── InputManager       — Raw DOM events → EventBus (singleton)
 ├── InputService       — Action-based input queries (singleton)
 ├── PlayerController   — Reads input, drives motor
 │    └── CharacterMotor — Movement state machine, physics
 │         └── MovementState — Velocity, grounded, wish direction
 ├── CollisionWorld     — Mesh collider registry
 ├── CollisionSolver    — AABB collision detection & response
 ├── CameraController   — Yaw/pivot mouse look
 ├── DebugOverlay       — FPS, collision stats
 └── MovementOverlay    — Movement-specific stats
```

## Key Difference from Typical Game Engine

There is no "manager class" pattern. Services use singletons (`InputService`, `SceneManager`), and the engine creates controllers directly rather than through a generic manager registry.

## Per-Frame Data Flow

```
InputManager (raw DOM events → EventBus)
    ↓
InputService (action state: pressed/justPressed/justReleased)
    ↓
PlayerController.update():
  1. Read input actions → MovementIntent
  2. Call motor.move(intent, dt)
       ↓
CharacterMotor.move():
  1. Wall run timer & exit check
  2. Wall run activation check
  3. Gravity (wall-run-adjusted or normal)
  4. Ground movement (acceleration/friction per-axis)
  5. Air movement (Source-style wishdir acceleration)
  6. Wall run wall-normal velocity removal
  7. Compute desired position from velocity
  8. CollisionSolver.resolve(current, desired) → {position, grounded}
  9. Update position, apply grounded state
    ↓
CameraController — yaw/pitch from mouse
SceneManager.activeScene.update()
DebugOverlay & MovementOverlay
Renderer.render()
```

## Module Dependencies

- `CharacterMotor` → `MovementState`, `MovementConfig`, `CollisionSolver`
- `CollisionSolver` → `CollisionWorld`, `AABB`
- `PlayerController` → `InputService`, `CharacterMotor`, `PlayerState`
- `InputService` → `InputActions`, `InputBindings`
- `InputManager` → `EventBus`
- `Engine` → everything
