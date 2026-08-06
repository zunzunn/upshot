import { PassiveAbility, PlaceholderPassive } from './PassiveAbility';
import { UltimateAbility, RunnerUltimate } from './UltimateAbility';
import type { HeroType } from './HeroType';

export abstract class Hero {
  abstract readonly name: string;
  abstract readonly type: HeroType;
  abstract readonly passive: PassiveAbility;
  abstract readonly ultimate: UltimateAbility;

  update(deltaTime: number): void {
    this.passive.update(deltaTime);
    this.ultimate.update(deltaTime);
  }
}

export class RunnerHero extends Hero {
  readonly name = 'Runner';
  readonly type: HeroType = 'Runner';
  readonly passive: PassiveAbility;
  readonly ultimate: UltimateAbility;

  constructor() {
    super();
    this.passive = new PlaceholderPassive();
    this.ultimate = new RunnerUltimate(10.0);
  }
}
