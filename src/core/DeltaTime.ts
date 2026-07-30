export class DeltaTime {
  private static instance: DeltaTime;
  private previousTime = 0;
  private _deltaTime = 0;
  private _elapsedTime = 0;

  static getInstance(): DeltaTime {
    if (!DeltaTime.instance) {
      DeltaTime.instance = new DeltaTime();
    }
    return DeltaTime.instance;
  }

  update(currentTime: number): void {
    if (this.previousTime === 0) {
      this.previousTime = currentTime;
    }
    const raw = (currentTime - this.previousTime) / 1000;
    this._deltaTime = Math.min(raw, 0.1);
    this._elapsedTime += this._deltaTime;
    this.previousTime = currentTime;
  }

  get deltaTime(): number {
    return this._deltaTime;
  }

  get elapsedTime(): number {
    return this._elapsedTime;
  }

  reset(): void {
    this.previousTime = 0;
    this._deltaTime = 0;
    this._elapsedTime = 0;
  }
}
