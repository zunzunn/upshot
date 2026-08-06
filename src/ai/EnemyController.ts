import {
  BoxGeometry,
  Mesh,
  MeshStandardMaterial,
  Scene,
  Vector3,
} from 'three';
import { EnemyState } from './EnemyState';
import { HealthComponent } from '../combat/HealthComponent';
import type { Damageable } from '../combat/Damageable';
import type { CollisionSolver } from '../collision/CollisionSolver';
import type { IUpdatable, IDisposable } from '../types';

import type { PlayerController } from '../player/PlayerController';

export class EnemyController implements Damageable, IUpdatable, IDisposable {
  readonly mesh: Mesh;
  readonly health: HealthComponent;
  state: EnemyState = EnemyState.Idle;

  readonly spawnPosition: Vector3;
  attackCooldownTimer = 0;
  private readonly attackInterval = 1.0;
  private readonly attackDamage = 20;

  private collisionSolver?: CollisionSolver;
  private speed = 4.0;
  private respawnTimer = 0;
  private lastPlayerPos = new Vector3();

  constructor(spawnPos: Vector3, maxHp = 100, solver?: CollisionSolver) {
    this.spawnPosition = spawnPos.clone();
    this.collisionSolver = solver;
    this.health = new HealthComponent(maxHp);

    const geo = new BoxGeometry(1, 2, 1);
    const mat = new MeshStandardMaterial({ color: 0xcc3333, roughness: 0.5 });
    this.mesh = new Mesh(geo, mat);
    this.mesh.position.copy(this.spawnPosition);
    this.mesh.name = 'EnemyAI';
    this.mesh.userData.damageable = this;
    this.mesh.userData.noCollide = true;
  }

  addToScene(scene: Scene): void {
    scene.add(this.mesh);
  }

  takeDamage(amount: number): void {
    if (this.state === EnemyState.Death) return;

    this.health.takeDamage(amount);
    console.log(
      `[EnemyAI] Took ${amount} damage! Remaining HP: ${this.health.currentHealth}/${this.health.maxHealth}`,
    );

    if (this.health.isDead()) {
      this.die();
    }
  }

  isDead(): boolean {
    return this.health.isDead();
  }

  private die(): void {
    this.state = EnemyState.Death;
    this.respawnTimer = 3.0; // 3 seconds before respawn
    this.mesh.userData.noCollide = true;
    console.log('[EnemyAI] Enemy died! Respawning in 3 seconds...');
  }

  private respawn(): void {
    this.health.currentHealth = this.health.maxHealth;
    this.mesh.position.copy(this.spawnPosition);
    this.mesh.rotation.set(0, 0, 0);
    this.mesh.scale.set(1, 1, 1);
    this.mesh.userData.noCollide = true;
    this.state = EnemyState.Idle;
    this.attackCooldownTimer = 0;
    console.log('[EnemyAI] Enemy respawned at original spawn point!');
  }

  getDistanceToPlayer(): number {
    return this.mesh.position.distanceTo(this.lastPlayerPos);
  }

  update(dt: number, _elapsedTime?: number, playerPos?: Vector3, playerController?: PlayerController): void {
    if (playerPos) {
      this.lastPlayerPos.copy(playerPos);
    }

    // 1. Death State Handling
    if (this.state === EnemyState.Death) {
      this.respawnTimer -= dt;

      // Death placeholder animation: tilt over and sink slightly
      if (this.mesh.rotation.z < Math.PI / 2) {
        this.mesh.rotation.z += (Math.PI / 2) * (dt / 0.4);
      }

      if (this.respawnTimer <= 0) {
        this.respawn();
      }
      return;
    }

    // 2. Idle, Chase, and Attack State Machine
    const dist = this.mesh.position.distanceTo(this.lastPlayerPos);

    if (dist <= 2.0) {
      this.state = EnemyState.Attack;
    } else if (dist <= 20) {
      this.state = EnemyState.Chase;
    } else {
      this.state = EnemyState.Idle;
    }

    // Always face player horizontally
    const lookTarget = new Vector3(this.lastPlayerPos.x, this.mesh.position.y, this.lastPlayerPos.z);
    this.mesh.lookAt(lookTarget);

    if (this.state === EnemyState.Attack) {
      // Stop moving and attack player every 1.0 second
      this.attackCooldownTimer -= dt;
      if (this.attackCooldownTimer <= 0) {
        this.attackCooldownTimer = this.attackInterval;
        if (playerController && !playerController.isDead()) {
          playerController.takeDamage(this.attackDamage);
          console.log(`[EnemyAI] Attacked player for ${this.attackDamage} damage!`);
        }
      }
    } else if (this.state === EnemyState.Chase) {
      this.attackCooldownTimer = 0;
      const dir = new Vector3()
        .subVectors(this.lastPlayerPos, this.mesh.position);
      dir.y = 0; // Move horizontally
      dir.normalize();

      const moveDist = this.speed * dt;
      const targetPos = this.mesh.position.clone().addScaledVector(dir, moveDist);

      if (this.collisionSolver) {
        const resolved = this.collisionSolver.resolve(this.mesh.position, targetPos);
        this.mesh.position.copy(resolved.position);
      } else {
        this.mesh.position.copy(targetPos);
      }
    } else {
      this.attackCooldownTimer = 0;
    }
  }

  dispose(): void {
    if (this.mesh.parent) {
      this.mesh.parent.remove(this.mesh);
    }
    this.mesh.geometry.dispose();
    if (Array.isArray(this.mesh.material)) {
      this.mesh.material.forEach((m) => m.dispose());
    } else {
      this.mesh.material.dispose();
    }
  }
}
