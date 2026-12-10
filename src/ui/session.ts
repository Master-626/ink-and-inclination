import { retargetBranch } from "../engine/initial";
import type { GameState } from "../engine/types";
import { retargetPackBranch } from "../stories/engine";
import { isPackState, normalizeLoadedState, type AnyGameState, type SaveFile } from "../storage/saves";

export interface Session<S extends AnyGameState = GameState> {
  state: S;
  undo: S[];
}

/** A restored save starts a new branch so pending replies cannot overwrite it. */
export function sessionFromSave(save: SaveFile<GameState>): Session<GameState>;
export function sessionFromSave(save: SaveFile): Session<AnyGameState>;
export function sessionFromSave(save: SaveFile): Session<AnyGameState> {
  const normalized = normalizeLoadedState(save.state);
  const state = isPackState(normalized) ? retargetPackBranch(normalized) : retargetBranch(normalized);
  return {
    state,
    undo: save.undo.slice(-8).map(normalizeLoadedState),
  };
}

export function routeForState(state: AnyGameState): "play" | "preview" | "ending" {
  if (isPackState(state)) {
    return state.ending ? "ending" : "play";
  }
  if (state.ending_id) return "ending";
  return state.mode === "preview" ? "preview" : "play";
}
