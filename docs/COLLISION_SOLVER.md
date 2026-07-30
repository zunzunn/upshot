# Collision Solver

## CollisionSolver

Handles AABB-vs-mesh collision detection and response.

## resolve()

```typescript
resolve(current: Vector3, desired: Vector3): { position: Vector3; grounded: boolean }
```

### Algorithm

```
Input: current (feet position), desired (feet position)
Output: resolved position, grounded flag

1. If no movement (dx=0, dy=0, dz=0):
   → Just check isOnGround at current position.
   → Skip wall detection if grounded.
   
2. Vertical (Y) pass:
   a. Test if moving up would collide: test(current.x, current.y + dy, current.z)
   b. If blocked: allowY = false, dy effectively = 0
   c. resultY = current.y + (allowY ? dy : 0)
   d. Clamp resultY >= groundY (0)
   e. grounded = (dy < 0 && !allowY) || isOnGround at resultY

3. Horizontal (X) pass:
   a. Test if moving in X would collide: test(current.x + dx, resultY, current.z, planar=true)
   b. Note: planar=true means Y-axis is ignored for overlap test
   c. If blocked: allowX = false, dx = 0
   d. resultX = current.x + (allowX ? dx : 0)

4. Horizontal (Z) pass:
   a. Same as X but at (resultX, resultY, current.z + dz)
   b. If blocked: allowZ = false, dz = 0
   c. resultZ = current.z + (allowZ ? dz : 0)

5. Wall detection:
   a. Call checkWallContact(resultX, resultY, resultZ)
   b. Store isTouchingWall / wallNormal

6. Return { position: (resultX, resultY, resultZ), grounded }
```

### Important: Velocity NOT Modified

The solver does NOT modify velocity. The motor is responsible for updating velocity based on resolved position. After `resolve()` returns, if the motor detects `resolved.grounded`, it sets `velocity.y = 0`.

## AABB Player Size

- Half-width (XZ): 0.3
- Height (Y): 1.8

The AABB is centered at the "feet" position (bottom center):

```typescript
// Player AABB: from (-0.3, 0, -0.3) to (0.3, 1.8, 0.3)
this.player = new AABB(
  new Vector3(-halfWidth, 0, -halfWidth),      // min
  new Vector3(halfWidth, height, halfWidth),    // max
);
```

## Ground Detection (isOnGround)

```typescript
isOnGround(x, y, z): boolean
1. Nudge AABB down by EPSILON (0.001)
2. Check overlap with implicit floor AABB (infinite plane at groundY=0)
3. Also check overlap with world meshes
```

## checkWallContact

See [WALL_DETECTION.md](./WALL_DETECTION.md).
