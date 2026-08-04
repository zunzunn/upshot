import { Vector3 } from 'three';
import type { CollisionWorld } from './CollisionWorld';
import { AABB } from './AABB';

const _result = new Vector3();
const _wallResult = new Vector3();
const EPSILON = 0.001;
const INF = 1e10;

export class CollisionSolver {
  isTouchingWall = false;
  wallNormal: Vector3 | null = null;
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

  checkWallContact(x: number, y: number, z: number, wallRunActive = false): Vector3 | null {
    const margin = wallRunActive ? 0.05 : 0.02;
    const nudge = this.halfWidth + margin;
    if (this.test(x + nudge, y, z, false)) return _wallResult.set(-1, 0, 0);
    if (this.test(x - nudge, y, z, false)) return _wallResult.set( 1, 0, 0);
    if (this.test(x, y, z + nudge, false)) return _wallResult.set(0, 0, -1);
    if (this.test(x, y, z - nudge, false)) return _wallResult.set(0, 0,  1);
    return null;
  }

  resolve(
    current: Vector3,
    desired: Vector3,
    wallRunActive = false,
  ): { position: Vector3; grounded: boolean } {
    const dx = desired.x - current.x;
    const dy = desired.y - current.y;
    const dz = desired.z - current.z;

    let resultX = current.x;
    let resultY = current.y;
    let resultZ = current.z;
    let grounded = false;

    if (dx === 0 && dy === 0 && dz === 0) {
      grounded = this.isOnGround(current.x, current.y, current.z);
    } else {
      const allowY = dy === 0 || !this.test(current.x, current.y + dy, current.z, false);
      resultY = current.y + (allowY ? dy : 0);

      if (resultY < this.groundY) {
        resultY = this.groundY;
      }

      grounded = (dy < 0 && !allowY) || this.isOnGround(current.x, resultY, current.z);

      const allowX = dx === 0 || !this.test(current.x + dx, resultY, current.z, true);
      resultX = current.x + (allowX ? dx : 0);

      const allowZ = dz === 0 || !this.test(resultX, resultY, current.z + dz, true);
      resultZ = current.z + (allowZ ? dz : 0);
    }

    const wallN = this.checkWallContact(resultX, resultY, resultZ, wallRunActive);
    if (wallN) {
      this.isTouchingWall = true;
      if (!this.wallNormal) this.wallNormal = new Vector3();
      this.wallNormal.copy(wallN);
    } else {
      this.isTouchingWall = false;
    }

    return { position: _result.set(resultX, resultY, resultZ), grounded };
  }
}
