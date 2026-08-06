export interface IUpdatable {
  update(deltaTime: number, elapsedTime: number): void;
}

export interface IDisposable {
  dispose(): void;
}

export type EventMap = {
  tick: { deltaTime: number; elapsedTime: number };
  resize: { width: number; height: number };
  keydown: KeyboardEvent;
  keyup: KeyboardEvent;
  mousedown: MouseEvent;
  mouseup: MouseEvent;
  mousemove: MouseEvent;
  wheel: WheelEvent;
  sceneChange: { from: string | null; to: string };
  'pointerlock:locked': undefined;
  'pointerlock:unlocked': undefined;
  'pointerlock:error': { message: string };
  'mouse:moved': { deltaX: number; deltaY: number };
  'mouse:wheel': { deltaY: number };
};

export interface FrameStats {
  fps: number;
  frameTime: number;
}
