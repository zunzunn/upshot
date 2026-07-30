import { Vector3 } from 'three';

export class MovementIntent {
  readonly direction = new Vector3();
  speed = 0;
  jumpHeld = false;
  forwardHeld = false;
}
