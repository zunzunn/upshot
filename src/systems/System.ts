import type { IUpdatable, IDisposable } from '../types';

export abstract class System implements IUpdatable, IDisposable {
  abstract update(deltaTime: number, elapsedTime: number): void;
  abstract dispose(): void;
}
