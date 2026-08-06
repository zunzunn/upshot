import { Vector3, Scene } from 'three';
import { EnemyController } from './EnemyController';
import type { CollisionSolver } from '../collision/CollisionSolver';
import type { IUpdatable, IDisposable } from '../types';

import type { PlayerController } from '../player/PlayerController';

export class EnemyManager implements IUpdatable, IDisposable {
  private static instance: EnemyManager;
  readonly enemies: EnemyController[] = [];

  static getInstance(): EnemyManager {
    if (!EnemyManager.instance) {
      EnemyManager.instance = new EnemyManager();
    }
    return EnemyManager.instance;
  }

  get primaryEnemy(): EnemyController | undefined {
    return this.enemies[0];
  }

  spawnEnemy(spawnPos: Vector3, scene: Scene, solver?: CollisionSolver): EnemyController {
    const enemy = new EnemyController(spawnPos, 100, solver);
    enemy.addToScene(scene);
    this.enemies.push(enemy);
    return enemy;
  }

  update(dt: number, elapsedTime?: number, playerPos?: Vector3, playerController?: PlayerController): void {
    for (const enemy of this.enemies) {
      enemy.update(dt, elapsedTime, playerPos, playerController);
    }
  }

  dispose(): void {
    for (const enemy of this.enemies) {
      enemy.dispose();
    }
    this.enemies.length = 0;
  }
}
