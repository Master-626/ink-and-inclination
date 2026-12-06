import { retargetBranch } from "../engine/initial";
import type { GameState } from "../engine/types";
import { normalizeLoadedState, type SaveFile } from "../storage/saves";

export interface Session {
  state: GameState;
  undo: GameState[];
}

/** A restored save starts a new branch so pending replies cannot overwrite it. */
export function sessionFromSave(save: SaveFile): Session {
  return {
    state: retargetBranch(normalizeLoadedState(save.state)),
    undo: save.undo.slice(-8).map(normalizeLoadedState),
  };
}

export function routeForState(state: GameState): "play" | "preview" | "ending" {
  if (state.ending_id) return "ending";
  return state.mode === "preview" ? "preview" : "play";
}
