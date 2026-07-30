# Debug

## DebugOverlay

Toggled via F3 key. Shows:

```
FPS: 60
Frame: 16.67ms
DC: 5 | Tri: 120 | Geom: 8 | Tex: 0
TouchingWall: true | WallNormal: (0.00, 0.00, -1.00)
```

- Reads `CollisionSolver.isTouchingWall` and `wallNormal` directly
- Shows FPS, frame time, renderer stats (draw calls, triangles, geometries, textures)

## MovementOverlay

Toggled separately (also F3). Shows:

```
FPS: 60
H Speed: 5.23
T Speed: 5.23
V Vel: -2.10
Sliding: false
Grounded: true
Sprinting: true
Bunny Hop: 0
WallRunning: false
WallRunTimer: 0.00
```

- Reads `PlayerController.motor` state directly
- Shows horizontal speed, total speed, vertical velocity

## F3 Toggle

Both overlays use the F3 key to toggle visibility independently. Each has its own `display: none` toggle.

## Planned

- AABB wireframe visualization
- Collision mesh wireframe overlay
- Debug lines for velocity vectors
