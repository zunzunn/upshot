# Engine

## Initialization Order

```
Engine.init():
 1. Renderer.init()
 2. SceneManager.getInstance()
 3. InputManager.getInstance().init()
 4. ResizeManager.getInstance().init()
 5. AssetManager.getInstance()
 6. PointerLockManager.init()
 7. MouseInputManager.init()
 8. InputService.getInstance().init()
 9. Create scene (MovementPlayground) → SceneManager.add('playground')
10. Create player rig (Group), yawPivot, pitchPivot
11. Position rig at (0, 3, 0)
12. CameraController.init(yaw, pitch)
13. CollisionWorld.populateFromScene(scene.threeScene)
14. CollisionSolver(collisionWorld, halfWidth=0.3, height=1.8)
15. PlayerController(rig, yawPivot, inputService, solver)
16. DebugOverlay(renderer, solver)
17. MovementOverlay(playerController)
18. GameLoop.start()
```

## Game Loop Registration Order

Registered via `gameLoop.register()`:
1. DebugOverlay — FPS, collision info
2. MouseInputManager — mouse deltas
3. PlayerController — input + motor
4. MovementOverlay — movement stats
5. InputService — clears justPressed/justReleased

## Game Loop

- `requestAnimationFrame`-based
- Delta time passed to all updatables
- No fixed timestep (variable dt)

## Player Rig Structure

```
playerRig (Group, position at spawn)
 └── yawPivot (Group, y-offset = 1.8)
      └── pitchPivot (Group)
           └── camera (PerspectiveCamera)
```

- Camera eye height: 1.8 (yawPivot offset) + rig y-position
- Initial spawn: (0, 3, 0) looking toward +X
- Camera FOV: 75°, near: 0.1, far: 1000
