import type { IUpdatable, IDisposable } from '../types';
import type { Hero } from './Hero';
import { RunnerHero } from './Hero';
import type { HeroType } from './HeroType';

export class HeroManager implements IUpdatable, IDisposable {
  private static instance: HeroManager;
  private currentHero: Hero;
  private heroMap = new Map<HeroType, Hero>();

  constructor() {
    HeroManager.instance = this;
    const runner = new RunnerHero();
    this.heroMap.set(runner.type, runner);
    this.currentHero = runner;
  }

  static getInstance(): HeroManager {
    if (!HeroManager.instance) {
      HeroManager.instance = new HeroManager();
    }
    return HeroManager.instance;
  }

  getCurrentHero(): Hero {
    return this.currentHero;
  }

  setHero(type: HeroType): void {
    const hero = this.heroMap.get(type);
    if (hero) {
      this.currentHero = hero;
      console.log(`[HeroManager] Switched to hero: ${hero.name}`);
    }
  }

  activatePassive(): boolean {
    return this.currentHero.passive.activate();
  }

  activateUltimate(): boolean {
    return this.currentHero.ultimate.activate();
  }

  update(deltaTime: number, _elapsedTime?: number): void {
    this.currentHero.update(deltaTime);
  }

  dispose(): void {
    this.heroMap.clear();
  }
}
