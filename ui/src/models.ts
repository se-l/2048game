// Data models and enums for 2048 game
export type Grid = number[][];

export enum Direction {
  Up = 0,
  Down = 1,
  Left = 2,
  Right = 3,
}

export enum Action {
  Start = 'start',
  Restart = 'restart',
  Move = 'move',
  Hint = 'hint',
}

export enum HintModel {
  ExpectimaxPython = 'expectimax python',
}

export interface HintMetrics {
  model: HintModel;
  direction: Direction,
  boardsSimulated?: number;
  depth?: number;
  move?: number;
  duration?: number;
}

export interface GameState {
  size: number;
  grid: Grid;
  score: number;
  moves: number;
  status?: string;
  error?: string;
  hintMetrics?: HintMetrics;
}

export type ClientAction =
  | { channel: Action.Start; size?: number }
  | { channel: Action.Restart }
  | { channel: Action.Move; direction: Direction }
  | { channel: Action.Hint; model: HintModel };

export type ServerMessage =
  | { channel: 'state'; state: GameState }
  | { channel: 'status'; message: string }
  | { channel: 'error'; message: string }
  | { channel: 'hintMetrics'; metrics: HintMetrics };
