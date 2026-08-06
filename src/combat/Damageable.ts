export interface Damageable {
  takeDamage(amount: number): void;
  isDead(): boolean;
}
