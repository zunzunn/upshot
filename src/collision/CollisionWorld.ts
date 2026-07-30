import { Scene, Mesh, Box3, Vector3 } from 'three';
import { AABB } from './AABB';

const _box = new Box3();

export class CollisionWorld {
  private colliders: AABB[] = [];

  register(aabb: AABB): void {
    this.colliders.push(aabb);
  }

  remove(aabb: AABB): void {
    const index = this.colliders.indexOf(aabb);
    if (index !== -1) {
      this.colliders.splice(index, 1);
    }
  }

  checkCollision(point: Vector3, planar = false): boolean {
    for (let i = 0; i < this.colliders.length; i++) {
      if (this.colliders[i].intersectsPoint(point, planar)) {
        return true;
      }
    }
    return false;
  }

  checkOverlap(aabb: AABB, planar = false): boolean {
    for (let i = 0; i < this.colliders.length; i++) {
      if (aabb.intersectsAABB(this.colliders[i], planar)) {
        return true;
      }
    }
    return false;
  }

  getAll(): readonly AABB[] {
    return this.colliders;
  }

  clear(): void {
    this.colliders.length = 0;
  }

  populateFromScene(scene: Scene): void {
    scene.traverse((child) => {
      if (child instanceof Mesh && !child.userData.noCollide) {
        _box.setFromObject(child);
        this.register(new AABB(_box.min, _box.max));
      }
    });
  }
}
