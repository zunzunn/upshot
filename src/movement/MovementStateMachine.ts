import type { CharacterMotor } from './CharacterMotor';
import type { MovementIntent } from './MovementIntent';
import type { IMovementState, MovementStateId } from './states/IMovementState';
import { GroundedState } from './states/GroundedState';
import { AirborneState } from './states/AirborneState';
import { SlidingState } from './states/SlidingState';
import { WallRunningState } from './states/WallRunningState';
import { GrapplingState } from './states/GrapplingState';
import { DashingState } from './states/DashingState';

export interface MovementContext {
  dt: number;
  isGrappleHeld: boolean;
}

export class MovementStateMachine {
  private states = new Map<MovementStateId, IMovementState>();
  private currentState!: IMovementState;

  constructor(private motor: CharacterMotor) {
    this.registerState(new GroundedState());
    this.registerState(new AirborneState());
    this.registerState(new SlidingState());
    this.registerState(new WallRunningState());
    this.registerState(new GrapplingState());
    this.registerState(new DashingState());

    this.currentState = this.states.get('Grounded')!;
    this.currentState.enter(this.motor);
    this.motor.state.currentMovementState = this.currentState.name;
  }

  private registerState(state: IMovementState): void {
    this.states.set(state.id, state);
  }

  get currentStateObj(): IMovementState {
    return this.currentState;
  }

  get activeStateId(): MovementStateId {
    return this.currentState.id;
  }

  get activeStateName(): string {
    return this.currentState.name;
  }

  transitionTo(id: MovementStateId): void {
    if (this.currentState.id === id) return;
    const nextState = this.states.get(id);
    if (!nextState) return;

    this.currentState.exit(this.motor);
    this.currentState = nextState;
    this.currentState.enter(this.motor);
    this.motor.state.currentMovementState = this.currentState.name;
  }

  update(intent: MovementIntent, dt: number, context: MovementContext): void {
    this.currentState.update(this.motor, intent, dt, context);
    this.motor.state.currentMovementState = this.currentState.name;
  }
}
