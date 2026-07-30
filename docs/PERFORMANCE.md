# Performance

## Current Profile

- MovementPlayground: ~6 colliders (2 walls + ground implicit)
- `CollisionWorld.checkOverlap()`: O(n) scan of all colliders
- `CollisionSolver.checkWallContact()`: 4 nudge checks × all colliders

## Bottlenecks

1. **O(n) broadphase**: Each collision check iterates all colliders. Fine for < 100, but will degrade with large scenes.

2. **AABB overlap test**: `AABB.intersectsAABB()` is simple but called repeatedly.

3. **THREE.Box3.setFromObject()**: Only called once during `populateFromScene()`, not a runtime concern.

## Optimization Opportunities

- Spatial hash grid for broadphase
- Only rebuild collision world on scene change (already done)
- Object pooling for temporary vectors (some reused in solver)
- Use `planar` flag to skip Y axis during horizontal checks (already done)

## No CCD

No continuous collision detection. Tunneling possible through thin walls (≤ 0.3 units) at high speeds (> 15 m/s).
