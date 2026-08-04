import type { IUpdatable, IDisposable } from "../types";
import type { Renderer } from "../engine/Renderer";
import type { CollisionSolver } from "../collision/CollisionSolver";

export class DebugOverlay implements IUpdatable, IDisposable {
  constructor(
    _renderer: Renderer,
    _solver: CollisionSolver,
  ) {}

  update(_deltaTime: number, _elapsedTime: number): void {}

  dispose(): void {}
}
