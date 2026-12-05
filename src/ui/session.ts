import type { GameState } from "../engine/types";

export interface Session {
  state: GameState;
  undo: GameState[];
}
