import { Vector3 } from 'three';
import type { CollisionWorld } from './CollisionWorld';
import { AABB } from './AABB';

const _dir = new Vector3();
const _testPos = new Vector3();

export class CollisionSolver {
  private playerAABB: AABB;

  constructor(
    private world: CollisionWorld,
    private halfWidth: number,
    private height: number,
  ) {
    this.playerAABB = new AABB(
      new Vector3(-halfWidth, 0, -halfWidth),
      new Vector3(halfWidth, height, halfWidth),
    );
  }

  resolve(current: Vector3, desired: Vector3): Vector3 {
    this.playerAABB.setFromCenter(desired.x, desired.y, desired.z, this.halfWidth, this.height);

    if (!this.world.checkOverlap(this.playerAABB, true)) {
      return desired;
    }

    _dir.copy(desired).sub(current);
    const len = _dir.length();

    if (len === 0) return current;

    _dir.divideScalar(len);

    let lo = 0;
    let hi = len;

    for (let i = 0; i < 10; i++) {
      const t = (lo + hi) / 2;
      _testPos.copy(current).addScaledVector(_dir, t);
      this.playerAABB.setFromCenter(_testPos.x, _testPos.y, _testPos.z, this.halfWidth, this.height);
      if (this.world.checkOverlap(this.playerAABB, true)) {
        hi = t;
      } else {
        lo = t;
      }
    }

    return _testPos.copy(current).addScaledVector(_dir, lo);
  }
}
