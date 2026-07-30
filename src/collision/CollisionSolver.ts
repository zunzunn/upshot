import { Vector3 } from 'three';
import type { CollisionWorld } from './CollisionWorld';
import { AABB } from './AABB';

const _desired = new Vector3();
const _result = new Vector3();
const EPSILON = 0.001;

export class CollisionSolver {
  private player: AABB;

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
  }

  private test(feetX: number, feetY: number, feetZ: number, planar: boolean): boolean {
    this.player.setFromCenter(feetX, feetY, feetZ, this.halfWidth, this.height);
    return this.world.checkOverlap(this.player, planar);
  }

  private isOnGround(x: number, y: number, z: number): boolean {
    if (y - EPSILON < this.groundY) return true;
    return this.test(x, y - EPSILON, z, false);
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
    let grounded = dy < 0 && !allowY;

    if (resultY < this.groundY) {
      resultY = this.groundY;
      grounded = true;
    }

    if (!grounded) {
      grounded = this.isOnGround(current.x, resultY, current.z);
    }

    const allowX = dx === 0 || !this.test(current.x + dx, resultY, current.z, true);
    const resultX = current.x + (allowX ? dx : 0);

    const allowZ = dz === 0 || !this.test(resultX, resultY, current.z + dz, true);
    const resultZ = current.z + (allowZ ? dz : 0);

    return { position: _result.set(resultX, resultY, resultZ), grounded };
  }
}
