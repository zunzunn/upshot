import {
  CylinderGeometry,
  Mesh,
  MeshStandardMaterial,
  Scene,
  Vector3,
  Camera,
} from 'three';
import type { IUpdatable, IDisposable } from '../types';

interface ShellCasing {
  mesh: Mesh;
  velocity: Vector3;
  spin: Vector3;
  age: number;
}

const _cameraPos = new Vector3();
const _right = new Vector3();
const _up = new Vector3();
const _forward = new Vector3();

export class ShellManager implements IUpdatable, IDisposable {
  private static instance: ShellManager;
  private shells: ShellCasing[] = [];
  private camera?: Camera;
  private scene?: Scene;

  // Configuration (M4.10)
  private readonly shellEjectVelocity = 2.5;
  private readonly shellUpVelocity = 1.0;
  private readonly shellLifetime = 5.0;
  private readonly maxShells = 50;

  private geometry = new CylinderGeometry(0.008, 0.008, 0.035, 8);
  private material = new MeshStandardMaterial({
    color: 0xd4af37, // Shiny gold
    metalness: 0.85,
    roughness: 0.25,
  });

  static getInstance(): ShellManager {
    if (!ShellManager.instance) {
      ShellManager.instance = new ShellManager();
    }
    return ShellManager.instance;
  }

  init(camera: Camera, scene: Scene): void {
    this.camera = camera;
    this.scene = scene;
  }

  ejectShell(overrideCamera?: Camera, overrideScene?: Scene): void {
    const camera = overrideCamera || this.camera;
    const scene = overrideScene || this.scene;
    if (!camera || !scene) return;

    camera.getWorldPosition(_cameraPos);
    camera.getWorldDirection(_forward);

    // Compute local camera right & up vectors
    _right.set(1, 0, 0).applyQuaternion(camera.quaternion).normalize();
    _up.set(0, 1, 0).applyQuaternion(camera.quaternion).normalize();

    // Port location: slightly right, down, and forward relative to camera
    const spawnPos = _cameraPos
      .clone()
      .addScaledVector(_right, 0.22)
      .addScaledVector(_up, -0.18)
      .addScaledVector(_forward, 0.35);

    const mesh = new Mesh(this.geometry, this.material);
    mesh.position.copy(spawnPos);
    mesh.rotation.set(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI,
    );
    mesh.userData.noCollide = true;
    mesh.name = 'ShellCasing';

    // Sideways + upward + random variance velocity
    const sideSpeed = this.shellEjectVelocity + (Math.random() - 0.5) * 0.4;
    const upSpeed = this.shellUpVelocity + (Math.random() - 0.5) * 0.3;
    const velocity = new Vector3()
      .addScaledVector(_right, sideSpeed)
      .addScaledVector(_up, upSpeed)
      .addScaledVector(_forward, (Math.random() - 0.5) * 0.4);

    // Random rotational spin
    const spin = new Vector3(
      (Math.random() - 0.5) * 20,
      (Math.random() - 0.5) * 20,
      (Math.random() - 0.5) * 20,
    );

    scene.add(mesh);
    this.shells.push({ mesh, velocity, spin, age: 0 });

    // Limit active shells to 50 (remove oldest if exceeded)
    if (this.shells.length > this.maxShells) {
      const oldest = this.shells.shift();
      if (oldest && oldest.mesh.parent) {
        oldest.mesh.parent.remove(oldest.mesh);
      }
    }
  }

  update(dt: number, _elapsedTime?: number): void {
    const gravity = 9.8;

    for (let i = this.shells.length - 1; i >= 0; i--) {
      const shell = this.shells[i];
      shell.age += dt;

      // Check lifetime expiration (5.0s)
      if (shell.age >= this.shellLifetime) {
        if (shell.mesh.parent) {
          shell.mesh.parent.remove(shell.mesh);
        }
        this.shells.splice(i, 1);
        continue;
      }

      // Apply gravity
      shell.velocity.y -= gravity * dt;

      // Integrate position & spin
      shell.mesh.position.addScaledVector(shell.velocity, dt);
      shell.mesh.rotation.x += shell.spin.x * dt;
      shell.mesh.rotation.y += shell.spin.y * dt;
      shell.mesh.rotation.z += shell.spin.z * dt;

      // Ground collision & bouncing (ground at Y = 0)
      const minGroundY = 0.015;
      if (shell.mesh.position.y <= minGroundY) {
        shell.mesh.position.y = minGroundY;

        // Bounce vertical velocity with restitution ~0.4
        shell.velocity.y = -shell.velocity.y * 0.4;
        shell.velocity.x *= 0.6; // Ground friction
        shell.velocity.z *= 0.6;
        shell.spin.multiplyScalar(0.5);

        // Stop jittering if velocity is small
        if (Math.abs(shell.velocity.y) < 0.1 && Math.hypot(shell.velocity.x, shell.velocity.z) < 0.1) {
          shell.velocity.set(0, 0, 0);
          shell.spin.set(0, 0, 0);
        }
      }
    }
  }

  dispose(): void {
    for (const shell of this.shells) {
      if (shell.mesh.parent) {
        shell.mesh.parent.remove(shell.mesh);
      }
    }
    this.shells = [];
    this.geometry.dispose();
    this.material.dispose();
  }
}
