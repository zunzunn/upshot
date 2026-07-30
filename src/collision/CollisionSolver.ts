import { Vector3 } from 'three';
import type { CollisionWorld } from './CollisionWorld';
import { AABB } from './AABB';

const _result = new Vector3();
const EPSILON = 0.001;
const INF = 1e10;

export class CollisionSolver {
  private player: AABB;
  private floor: AABB;

  constructor(
    private world: CollisionWorld,
    private halfWidth: number,
    private height: number,
    private groundY = 0,
  ) {
    this.player = new AABB(
      new Vector3(-halfWidth, 0, -halfWidth),
      new Vector3(halfWidth, height, halfWidth),
    );
    this.floor = new AABB(
      new Vector3(-INF, -INF, -INF),
      new Vector3(INF, this.groundY, INF),
    );
  }

  private test(feetX: number, feetY: number, feetZ: number, planar: boolean): boolean {
    this.player.setFromCenter(feetX, feetY, feetZ, this.halfWidth, this.height);
    return this.world.checkOverlap(this.player, planar);
  }

  private isOnGround(x: number, y: number, z: number): boolean {
    this.player.setFromCenter(x, y - EPSILON, z, this.halfWidth, this.height);
    if (this.player.intersectsAABB(this.floor, false)) return true;
    return this.world.checkOverlap(this.player, false);
  }

  resolve(
    current: Vector3,
    desired: Vector3,
  ): { position: Vector3; grounded: boolean } {
    const dx = desired.x - current.x;
    const dy = desired.y - current.y;
    const dz = desired.z - current.z;

    if (dx === 0 && dy === 0 && dz === 0) {
      return { position: current, grounded: this.isOnGround(current.x, current.y, current.z) };
    }

    const allowY = dy === 0 || !this.test(current.x, current.y + dy, current.z, false);
    let resultY = current.y + (allowY ? dy : 0);

    if (resultY < this.groundY) {
      resultY = this.groundY;
    }

    const grounded = (dy < 0 && !allowY) || this.isOnGround(current.x, resultY, current.z);

    const allowX = dx === 0 || !this.test(current.x + dx, resultY, current.z, true);
    const resultX = current.x + (allowX ? dx : 0);

    const allowZ = dz === 0 || !this.test(resultX, resultY, current.z + dz, true);
    const resultZ = current.z + (allowZ ? dz : 0);

    return { position: _result.set(resultX, resultY, resultZ), grounded };
  }
}
