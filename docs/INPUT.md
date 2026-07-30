# Input

## Two-Layer Architecture

### Layer 1: InputManager (raw events)

`InputManager` listens for DOM events and emits them on the `EventBus`:

```
Events: keydown, keyup, mousedown, mouseup, mousemove, wheel
```

Uses singleton pattern. Each event re-emits the native event on the bus.

### Layer 2: InputService (action-based)

`InputService` subscribes to EventBus events and maintains action state:

```
pressed: Set<string>       — currently held keys
justPressed: Set<string>   — keys pressed this frame
justReleased: Set<string>  — keys released this frame
```

Key state is tracked by `event.code` (e.g., `"KeyW"`, `"Space"`, `"ShiftLeft"`).

### Action Binding

InputActions defines symbolic action names:

```typescript
const Actions = {
  moveForward: 'moveForward',   // KeyW
  moveBackward: 'moveBackward', // KeyS
  moveLeft: 'moveLeft',         // KeyA
  moveRight: 'moveRight',       // KeyD
  jump: 'jump',                 // Space
  sprint: 'sprint',             // ShiftLeft
  crouch: 'crouch',             // KeyC
  interact: 'interact',         // KeyF
  // ...
};
```

Bindings are configurable via `InputBindings.ts`.

## Query Methods

```typescript
isActionPressed(action: Action): boolean    // held this frame
wasActionPressed(action: Action): boolean    // just pressed this frame
wasActionReleased(action: Action): boolean   // just released this frame
```

## Frame Lifecycle

```
1. InputService.update() — called by GameLoop
   - Clears justPressed and justReleased sets
2. During PlayerController.update():
   - isActionPressed() for held states (movement, sprint, crouch)
   - wasActionPressed() for edge-triggered actions (jump)
3. Next frame: InputService.update() clears again
```

## MouseInputManager

Separate service tracking mouse deltas for camera look:

```typescript
getDelta(): { x: number; y: number }
// Reset each frame
```

Works with `PointerLockManager` which manages the pointer lock API.
