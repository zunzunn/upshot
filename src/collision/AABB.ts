import { Vector3 } from 'three';

export class AABB {
  readonly min: Vector3;
  readonly max: Vector3;

  constructor(min: Vector3, max: Vector3) {
    this.min = min.clone();
    this.max = max.clone();
  }

  intersectsPoint(point: Vector3, planar = false): boolean {
    if (planar) {
      return (
        point.x >= this.min.x && point.x <= this.max.x &&
        point.z >= this.min.z && point.z <= this.max.z
      );
    }
    return (
      point.x >= this.min.x && point.x <= this.max.x &&
      point.y >= this.min.y && point.y <= this.max.y &&
      point.z >= this.min.z && point.z <= this.max.z
    );
  }

  intersectsAABB(other: AABB, planar = false): boolean {
    if (planar) {
      return (
        this.min.x <= other.max.x && this.max.x >= other.min.x &&
        this.min.z <= other.max.z && this.max.z >= other.min.z
      );
    }
    return (
      this.min.x <= other.max.x && this.max.x >= other.min.x &&
      this.min.y <= other.max.y && this.max.y >= other.min.y &&
      this.min.z <= other.max.z && this.max.z >= other.min.z
    );
  }

  setFromCenter(feetX: number, feetY: number, feetZ: number, halfW: number, height: number): void {
    this.min.set(feetX - halfW, feetY, feetZ - halfW);
    this.max.set(feetX + halfW, feetY + height, feetZ + halfW);
  }

  translate(offset: Vector3): void {
    this.min.add(offset);
    this.max.add(offset);
  }
}
