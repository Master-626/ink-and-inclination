import type { Locale, Localized } from "../locale";

export const DEFAULT_STORY_ID = "pride-and-prejudice";

export type StoryKind = "builtin" | "custom";

export interface StoryCharacterDef {
  id: string;
  name: Localized;
  role: Localized;
  voice: Localized;
  rapport: number;
  trust: number;
}

export interface StoryBeatDef {
  id: string;
  title: Localized;
  summary: Localized;
}

export interface StoryPlayerRole {
  id: string;
  name: Localized;
  summary: Localized;
}

export interface StoryPack {
  id: string;
  kind: StoryKind;
  title: Localized;
  author: string;
  year: string;
  originNote: Localized;
  playerRole: StoryPlayerRole;
  setting: Localized;
  characters: StoryCharacterDef[];
  opening: Localized;
  guidance: string;
  suggestedActions: Record<Locale, readonly string[]>;
  beats?: StoryBeatDef[];
}

export interface PackRelationship {
  rapport: number;
  trust: number;
  last_change: string;
  last_delta: number;
  last_change_revision: number;
}

export interface PackFact {
  id: string;
  text: string;
  turn: number;
}

export interface PackThread {
  id: string;
  status: "open" | "resolved" | "cancelled";
  text: string;
}

export interface PackBeatState {
  id: string;
  title: string;
  status: "pending" | "reached" | "altered" | "skipped";
  note: string;
}

export interface PackHistoryTurn {
  turn: number;
  player_action: string;
  narration: string;
  suggestions: string[];
  location: string;
  scene_summary: string;
}

export interface PackMemoryDigest {
  schema_version: 1;
  base_revision: number;
  from_turn: number;
  through_turn: number;
  bullets: string[];
}

export interface PackEnding {
  id: string;
  title: string;
  summary: string;
}

export interface PackGameState {
  schema_version: 1;
  engine: "pack";
  story_id: string;
  story_title?: string;
  player_role_name?: string;
  revision: number;
  turn: number;
  branch_id: string;
  story_language: Locale;
  mode: "live";
  scene_summary: string;
  location: string;
  present: string[];
  acquainted: string[];
  relationships: Record<string, PackRelationship>;
  facts: PackFact[];
  threads: PackThread[];
  beats: PackBeatState[];
  memory: PackMemoryDigest | null;
  history: PackHistoryTurn[];
  pending_suggestions: string[];
  ending: PackEnding | null;
}

export interface PackRelationshipDelta {
  character: string;
  metric: "rapport" | "trust";
  delta: number;
  reason: string;
}

export interface PackThreadUpdate {
  id: string;
  status: "open" | "resolved" | "cancelled";
  text: string;
}

export interface PackBeatUpdate {
  beat_id: string;
  status: "reached" | "altered" | "skipped";
  note: string;
}

export interface PackTurn {
  schema_version: 1;
  base_revision: number;
  narration: string;
  suggestions: string[];
  state_update: {
    scene_summary: string;
    location: string;
    present: string[];
    relationship_deltas: PackRelationshipDelta[];
    new_facts: string[];
    thread_updates: PackThreadUpdate[];
    beat_updates: PackBeatUpdate[];
    ending: PackEnding | null;
  };
}
