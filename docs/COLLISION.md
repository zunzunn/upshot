# Collision System

## CollisionWorld

Stores an array of `AABB` objects populated from scene meshes.

### Key Methods

```typescript
register(aabb: AABB): void
remove(aabb: AABB): void
checkOverlap(aabb: AABB, planar?: boolean): boolean  // AABB-vs-all colliders
checkCollision(point: Vector3, planar?: boolean): boolean  // Point-vs-all colliders
populateFromScene(scene: THREE.Scene): void  // Walk scene, register mesh AABBs
clear(): void
getAll(): readonly AABB[]
```

### populateFromScene

```typescript
scene.traverse((child) => {
  if (child instanceof Mesh && !child.userData.noCollide) {
    const box = new Box3().setFromObject(child);
    register(new AABB(box.min, box.max));
  }
});
```

- Skips meshes with `userData.noCollide = true`
- Creates world-space AABB from `Box3.setFromObject`

### Broadphase

Currently O(n) scan of all colliders. No spatial partitioning. Acceptable for < 100 meshes.

## Collision Tagging Convention

| `userData.noCollide` | Behavior |
|---|---|
| `true` | Skipped by `populateFromScene` — visual only |
| undefined/false | Added to collision world as AABB |

## Ground Plane

- Visual ground: large box mesh with `noCollide = true`
- Collision ground: implicit floor at y=0 handled by `CollisionSolver` (infinite AABB)
- Prevents ground from being detected as a wall
