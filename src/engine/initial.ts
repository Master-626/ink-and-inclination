import { L, pick } from "../locale";
import { CHAPTERS } from "../story/chapters";
import { CHARACTER_IDS, type CharacterId, type GameState, type PlayMode, type StoryLanguage } from "./types";

let branchCounter = 0;

export function newBranchId(): string {
  branchCounter += 1;
  const rand = Math.random().toString(36).slice(2, 8);
  return `b${Date.now().toString(36)}-${rand}-${branchCounter}`;
}

function relationship(rapport: number, trust: number) {
  return { rapport, trust, last_change: "", last_delta: 0, last_change_revision: 0 };
}

const STARTING: Record<CharacterId, { rapport: number; trust: number }> = {
  darcy: { rapport: 28, trust: 30 },
  jane: { rapport: 78, trust: 82 },
  wickham: { rapport: 40, trust: 36 },
  charlotte: { rapport: 72, trust: 70 },
  lydia: { rapport: 48, trust: 40 },
  mr_bennet: { rapport: 64, trust: 58 },
  mrs_bennet: { rapport: 50, trust: 42 },
  bingley: { rapport: 55, trust: 52 },
  collins: { rapport: 30, trust: 24 },
  georgiana: { rapport: 50, trust: 50 },
  lady_catherine: { rapport: 22, trust: 18 },
};

export function createGame(storyLanguage: StoryLanguage, mode: PlayMode): GameState {
  const beats = Object.fromEntries(
    CHAPTERS.flatMap((chapter) => chapter.beats).map((id) => [id, { id, outcome: "pending" as const, reason: "" }]),
  ) as GameState["beats"];

  const relationships = Object.fromEntries(
    CHARACTER_IDS.map((id) => [id, relationship(STARTING[id].rapport, STARTING[id].trust)]),
  ) as GameState["relationships"];

  return {
    schema_version: 1,
    story_id: "pride-and-prejudice",
    revision: 0,
    turn: 0,
    branch_id: newBranchId(),
    chapter_id: "ch01",
    scene_id: "prologue",
    location_id: "longbourn",
    clock_tick: 0,
    present: ["elizabeth", "jane", "mrs_bennet", "mr_bennet", "lydia", "charlotte"],
    story_language: storyLanguage,
    beats,
    relationships,
    facts: {
      elizabeth_commitment: "none",
      elizabeth_marriage: "unmarried",
      jane_bingley: "acquainted",
      charlotte_collins: "unattached",
      lydia_brighton: "not_offered",
      lydia_status: "home",
      lydia_risk: "latent",
      wickham_commitment: "none",
      darcy_explanation: "none",
      household_plan: "undecided",
      pemberley_visit: "unavailable",
      collins_proposal: "none",
      darcy_proposal: "none",
      wickham_account: "unheard",
      ball_attended: "not_held",
      netherfield_stay: "not_begun",
      hunsford_journey: "not_offered",
    },
    knowledge: {
      secret_georgiana: ["darcy", "georgiana", "wickham"],
      secret_jane_separation: ["darcy", "bingley"],
    },
    threads: [
      {
        id: "thread_assembly",
        status: "open",
        text: pick(L(
          "The Meryton assembly is still ahead of you.",
          "麦里屯的舞会还在前面。",
          "麥里屯的舞會還在前面。",
          "メリトンの集会は、まだこれからです。",
          "La asamblea de Meryton todavía está por delante.",
        ), storyLanguage),
        known_to: ["elizabeth", "jane", "mrs_bennet"],
        due_beat: "assembly_meeting",
      },
    ],
    events: [],
    pinned_event_ids: [],
    ending_id: null,
    memory: null,
    history: [],
    acquainted: ["jane", "lydia", "mr_bennet", "mrs_bennet", "charlotte"],
    mode,
    pending_suggestions: [],
  };
}

export function retargetBranch(state: GameState): GameState {
  return { ...state, branch_id: newBranchId() };
}
