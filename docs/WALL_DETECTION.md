# Wall Detection

## checkWallContact

Wall detection is implemented in `CollisionSolver.checkWallContact()`.

### Algorithm

```
1. Take the resolved AABB position (after horizontal push-out)
2. For each of the 4 horizontal directions:
   a. Nudge the AABB by (halfWidth + WALL_CHECK_OFFSET) in that direction
      - WALL_CHECK_OFFSET = 0.001 (to prevent floating-point false positives)
   b. Test the nudged AABB against all nearby collision meshes
   c. If overlap found, this is a wall contact
3. If a wall contact is found:
   - isTouchingWall = true
   - wallNormal = direction opposite to the nudged direction
     (e.g., nudged +X → wallNormal = (-1, 0, 0))
4. If no contact: isTouchingWall = false, wallNormal = null
```

### Why Nudge by halfWidth + 0.001?

The player AABB is already touching the wall after collision resolution (no gap). To detect the wall, we need to "peek" into it by the minimum amount. Half-width (0.3) + 0.001 ensures we're checking the space just inside the wall.

### Why Not Use the MTV Push-Out Direction?

The solver resolves along the axis of least penetration (MTV). If the player walks into a wall at an angle, the push-out axis might not be the wall normal. The `checkWallContact` method explicitly tests all 4 axes to find the actual wall.

## When checkWallContact Is Called

- After horizontal resolution in `resolve()`
- Only if the player is NOT grounded (wall running is an airborne state)
- The result is stored on the solver instance for use by `CharacterMotor`

## Edge Cases

### Corner Case

If the player is in a corner touching two walls simultaneously, `checkWallContact` returns the first wall normal found (search order: +X, -X, +Z, -Z). The player can wall run on either wall but may experience instability at corners.

### Diagonal Movement

The check uses AABB axes, not the velocity direction. This means a wall is detected regardless of whether the player is moving toward it — standing still against a wall also registers as `isTouchingWall`.

### Thin Walls

For walls thinner than the nudge distance (0.301), the AABB may "skip through" the wall during the nudge check. This is currently not handled.

## Solver State After resolve()

```typescript
solver.isTouchingWall  // boolean — true if any wall contact
solver.wallNormal      // Vector3 | null — the wall normal, if touching
```

These values are read by `CharacterMotor` in its wall running logic and by `DebugOverlay` for display.
