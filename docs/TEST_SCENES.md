# Test Scenes

## Currently: MovementPlayground

Loaded automatically on startup in `Engine.init()`. See [MOVEMENT_PLAYGROUND.md](./MOVEMENT_PLAYGROUND.md).

## How Scenes Work

Scenes extend the `Scene` base class:

```typescript
abstract class Scene {
  readonly threeScene: THREE.Scene;
  abstract onEnter(): void;
  abstract onExit(): void;
  abstract update(deltaTime: number, elapsedTime: number): void;
}
```

They are registered in `SceneManager` by key and set active via `SceneManager.setActive()`.

## How to Add a Scene

1. Create a class extending `Scene`
2. In `build()` method, create meshes and add to `this.scene`
3. Tag visual-only meshes with `userData.noCollide = true`
4. Register in `Engine.init()`:
   ```typescript
   const scene = new MyScene();
   SceneManager.getInstance().add('my-scene', scene);
   await SceneManager.getInstance().setActive('my-scene');
   ```
5. CollisionWorld is populated automatically via `populateFromScene(scene.threeScene)`
