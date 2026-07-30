# Scenes

## Scene Base Class

Scenes extend the `Scene` class which wraps a `THREE.Scene`:

```typescript
abstract class Scene {
  readonly threeScene: THREE.Scene;
  abstract onEnter(): void;
  abstract onExit(): void;
  abstract update(deltaTime: number, elapsedTime: number): void;
}
```

## Currently Loaded Scene

**MovementPlayground** is loaded on startup. See [MOVEMENT_PLAYGROUND.md](./MOVEMENT_PLAYGROUND.md).

## Collision Setup

`CollisionWorld.populateFromScene()` walks the scene graph and adds meshes. Meshes tagged with `userData.noCollide = true` are skipped (visual-only).
