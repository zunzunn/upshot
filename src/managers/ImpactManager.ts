import {
  BoxGeometry,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Scene,
  Vector3,
} from 'three';
import type { IUpdatable, IDisposable } from '../types';

interface ImpactParticle {
  mesh: Mesh;
  velocity: Vector3;
  age: number;
  maxAge: number;
}

const _up = new Vector3(0, 0, 1);
const _u = new Vector3();
const _v = new Vector3();
const _offsetPos = new Vector3();

export class ImpactManager implements IUpdatable, IDisposable {
  private static instance: ImpactManager;
  private decals: Mesh[] = [];
  private particles: ImpactParticle[] = [];
  private decalGeometry = new PlaneGeometry(0.2, 0.2);
  private decalMaterial = new MeshBasicMaterial({
    color: 0x1a1a1a,
    side: DoubleSide,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  private particleGeometry = new BoxGeometry(0.04, 0.04, 0.04);
  private particleMaterial = new MeshBasicMaterial({ color: 0xffcc44 });

  static getInstance(): ImpactManager {
    if (!ImpactManager.instance) {
      ImpactManager.instance = new ImpactManager();
    }
    return ImpactManager.instance;
  }

  get activeDecalCount(): number {
    return this.decals.length;
  }

  spawnImpact(hitPoint: Vector3, hitNormal: Vector3, scene: Scene): void {
    // 1. Calculate surface tangent vectors (_u, _v) for natural clustering
    if (Math.abs(hitNormal.y) < 0.99) {
      _u.set(0, 1, 0).cross(hitNormal).normalize();
    } else {
      _u.set(1, 0, 0).cross(hitNormal).normalize();
    }
    _v.copy(hitNormal).cross(_u).normalize();

    // 2. Random 2D offset within 0.02 units radius around hitPoint
    const r = Math.sqrt(Math.random()) * 0.02;
    const theta = Math.random() * Math.PI * 2;
    const rX = Math.cos(theta) * r;
    const rY = Math.sin(theta) * r;

    _offsetPos
      .copy(hitPoint)
      .addScaledVector(_u, rX)
      .addScaledVector(_v, rY)
      .addScaledVector(hitNormal, 0.003); // flush offset along normal

    const randomAngle = Math.random() * Math.PI * 2;
    const randomScale = 0.9 + Math.random() * 0.2; // ±10% size variation

    // 3. Create decal mesh
    const decalMesh = new Mesh(this.decalGeometry, this.decalMaterial);
    decalMesh.position.copy(_offsetPos);
    decalMesh.quaternion.setFromUnitVectors(_up, hitNormal);
    decalMesh.rotateZ(randomAngle);
    decalMesh.scale.set(randomScale, randomScale, 1);
    decalMesh.userData.noCollide = true;
    decalMesh.name = 'BulletDecal';

    scene.add(decalMesh);
    this.decals.push(decalMesh);

    // 4. Enforce 100 decal limit
    if (this.decals.length > 100) {
      const oldest = this.decals.shift();
      if (oldest && oldest.parent) {
        oldest.parent.remove(oldest);
      }
    }

    // 5. Spawn particle burst (8 particles, 0.3s maxAge)
    const particleCount = 8;
    for (let i = 0; i < particleCount; i++) {
      const particleMesh = new Mesh(this.particleGeometry, this.particleMaterial);
      particleMesh.position.copy(hitPoint);
      particleMesh.userData.noCollide = true;

      const spread = new Vector3(
        (Math.random() - 0.5) * 4,
        (Math.random() - 0.5) * 4,
        (Math.random() - 0.5) * 4,
      );
      const velocity = hitNormal.clone().multiplyScalar(4 + Math.random() * 4).add(spread);

      scene.add(particleMesh);
      this.particles.push({
        mesh: particleMesh,
        velocity,
        age: 0,
        maxAge: 0.3,
      });
    }
  }

  update(dt: number, _elapsedTime?: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += dt;

      if (p.age >= p.maxAge) {
        if (p.mesh.parent) {
          p.mesh.parent.remove(p.mesh);
        }
        this.particles.splice(i, 1);
      } else {
        p.mesh.position.addScaledVector(p.velocity, dt);
        const scale = Math.max(0, 1 - p.age / p.maxAge);
        p.mesh.scale.setScalar(scale);
      }
    }
  }

  dispose(): void {
    for (const decal of this.decals) {
      if (decal.parent) decal.parent.remove(decal);
    }
    this.decals = [];

    for (const p of this.particles) {
      if (p.mesh.parent) p.mesh.parent.remove(p.mesh);
    }
    this.particles = [];

    this.decalGeometry.dispose();
    this.decalMaterial.dispose();
    this.particleGeometry.dispose();
    this.particleMaterial.dispose();
  }
}
