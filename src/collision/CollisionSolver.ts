import { Vector3 } from 'three';
import type { CollisionWorld } from './CollisionWorld';
import { AABB } from './AABB';

const _test = new Vector3();

export class CollisionSolver {
  private player: AABB;

  constructor(
    private world: CollisionWorld,
    private halfWidth: number,
    private height: number,
  ) {
    this.player = new AABB(
      new Vector3(-halfWidth, 0, -halfWidth),
      new Vector3(halfWidth, height, halfWidth),
    );
  }

  private test(feetX: number, feetZ: number, feetY: number): boolean {
    this.player.setFromCenter(feetX, feetY, feetZ, this.halfWidth, this.height);
    return this.world.checkOverlap(this.player, true);
  }

  resolve(current: Vector3, desired: Vector3): Vector3 {
    const dx = desired.x - current.x;
    const dz = desired.z - current.z;

    if (dx === 0 && dz === 0) return current;

    const allowX = dx !== 0 && !this.test(current.x + dx, current.z, current.y);
    const resultX = current.x + (allowX ? dx : 0);

    const allowZ = dz !== 0 && !this.test(resultX, current.z + dz, current.y);
    const resultZ = current.z + (allowZ ? dz : 0);

    return _test.set(resultX, current.y, resultZ);
  }
}
