import type { Locale } from "../locale";

export const CHARACTER_IDS = [
  "darcy",
  "jane",
  "wickham",
  "charlotte",
  "lydia",
  "mr_bennet",
  "mrs_bennet",
  "bingley",
  "collins",
  "georgiana",
  "lady_catherine",
] as const;

export type CharacterId = (typeof CHARACTER_IDS)[number];

export const ACTOR_IDS = [
  ...CHARACTER_IDS,
  "elizabeth",
  "caroline",
  "mr_gardiner",
  "mrs_gardiner",
  "fitzwilliam",
  "reynolds",
  "narrator",
] as const;

export type ActorId = (typeof ACTOR_IDS)[number];

export const ENDING_IDS = [
  "earned_understanding",
  "prudent_match",
  "uncertain_promises",
  "own_course",
  "open_courtship",
] as const;

export type EndingId = (typeof ENDING_IDS)[number];

export const BEAT_IDS = [
  "assembly_meeting",
  "netherfield_stay",
  "wickham_story",
  "netherfield_ball",
  "collins_proposal",
  "hunsford_visit",
  "darcy_proposal",
  "darcy_account",
  "brighton_decision",
  "pemberley_visit",
  "lydia_crisis",
  "bingley_return",
  "lady_catherine_audience",
  "chosen_future",
] as const;

export type BeatId = (typeof BEAT_IDS)[number];

export const BEAT_OUTCOMES = [
  "pending",
  "fulfilled",
  "transformed",
  "averted",
  "declined",
  "missed",
  "not_applicable",
] as const;

export type BeatOutcome = (typeof BEAT_OUTCOMES)[number];

export const EVENT_KINDS = [
  "observed",
  "claim",
  "player_choice",
  "npc_choice",
  "promise",
  "disclosure",
] as const;

export type EventKind = (typeof EVENT_KINDS)[number];

export const FACT_KEYS = [
  "elizabeth_commitment",
  "elizabeth_marriage",
  "jane_bingley",
  "charlotte_collins",
  "lydia_brighton",
  "lydia_status",
  "lydia_risk",
  "wickham_commitment",
  "darcy_explanation",
  "household_plan",
  "pemberley_visit",
  "collins_proposal",
  "darcy_proposal",
  "wickham_account",
  "ball_attended",
  "netherfield_stay",
  "hunsford_journey",
] as const;

export type FactKey = (typeof FACT_KEYS)[number];

export interface Facts {
  elizabeth_commitment: "none" | "collins" | "darcy" | "wickham" | "open_courtship";
  elizabeth_marriage: "unmarried" | "collins" | "darcy" | "wickham";
  jane_bingley: "acquainted" | "attached" | "separated" | "engaged" | "married" | "declined";
  charlotte_collins: "unattached" | "engaged" | "married";
  lydia_brighton: "not_offered" | "offered" | "permitted" | "prevented";
  lydia_status: "home" | "brighton" | "eloped" | "married_wickham" | "supervised";
  lydia_risk: "latent" | "open" | "averted" | "realized";
  wickham_commitment: "none" | "courting_elizabeth" | "courting_lydia" | "engaged_lydia" | "exposed";
  darcy_explanation: "none" | "offered" | "received" | "declined";
  household_plan: "undecided" | "longbourn" | "hunsford" | "independent" | "pemberley" | "militia";
  pemberley_visit: "unavailable" | "offered" | "declined" | "visited";
  collins_proposal: "none" | "pending" | "accepted" | "refused" | "deferred";
  darcy_proposal: "none" | "pending" | "accepted" | "refused" | "deferred" | "withheld";
  wickham_account: "unheard" | "heard" | "questioned" | "contradicted";
  ball_attended: "not_held" | "invited" | "attended" | "declined";
  netherfield_stay: "not_begun" | "jane_invited" | "elizabeth_went" | "elizabeth_stayed_home" | "concluded";
  hunsford_journey: "not_offered" | "offered" | "accepted" | "declined" | "arrived";
}

export const FACT_VALUES: { [K in FactKey]: readonly Facts[K][] } = {
  elizabeth_commitment: ["none", "collins", "darcy", "wickham", "open_courtship"],
  elizabeth_marriage: ["unmarried", "collins", "darcy", "wickham"],
  jane_bingley: ["acquainted", "attached", "separated", "engaged", "married", "declined"],
  charlotte_collins: ["unattached", "engaged", "married"],
  lydia_brighton: ["not_offered", "offered", "permitted", "prevented"],
  lydia_status: ["home", "brighton", "eloped", "married_wickham", "supervised"],
  lydia_risk: ["latent", "open", "averted", "realized"],
  wickham_commitment: ["none", "courting_elizabeth", "courting_lydia", "engaged_lydia", "exposed"],
  darcy_explanation: ["none", "offered", "received", "declined"],
  household_plan: ["undecided", "longbourn", "hunsford", "independent", "pemberley", "militia"],
  pemberley_visit: ["unavailable", "offered", "declined", "visited"],
  collins_proposal: ["none", "pending", "accepted", "refused", "deferred"],
  darcy_proposal: ["none", "pending", "accepted", "refused", "deferred", "withheld"],
  wickham_account: ["unheard", "heard", "questioned", "contradicted"],
  ball_attended: ["not_held", "invited", "attended", "declined"],
  netherfield_stay: ["not_begun", "jane_invited", "elizabeth_went", "elizabeth_stayed_home", "concluded"],
  hunsford_journey: ["not_offered", "offered", "accepted", "declined", "arrived"],
};

export interface Relationship {
  rapport: number;
  trust: number;
  last_change: string;
  last_delta: number;
  last_change_revision: number;
}

export interface BeatState {
  id: BeatId;
  outcome: BeatOutcome;
  reason: string;
}

export interface StoryEvent {
  id: string;
  kind: EventKind;
  text: string;
  actor: ActorId;
  known_to: ActorId[];
  source_ids: string[];
  player_quote: string;
  turn: number;
}

export interface Thread {
  id: string;
  status: "open" | "resolved" | "cancelled";
  text: string;
  known_to: ActorId[];
  due_beat: BeatId | null;
}

export interface HistoryTurn {
  turn: number;
  player_action: string;
  narration: string;
  suggestions: string[];
  chapter_id: string;
  location_id: string;
}

export interface MemoryBullet {
  text: string;
  evidence_ids: string[];
  known_to: string[];
}

export interface MemoryDigest {
  schema_version: 1;
  base_revision: number;
  from_turn: number;
  through_turn: number;
  bullets: MemoryBullet[];
  unresolved_thread_ids: string[];
}

export type StoryLanguage = Locale;
export type PlayMode = "preview" | "live";

export interface GameState {
  schema_version: 1;
  story_id?: string;
  revision: number;
  turn: number;
  branch_id: string;
  chapter_id: string;
  scene_id: string;
  location_id: string;
  clock_tick: number;
  present: ActorId[];
  story_language: StoryLanguage;
  beats: Record<BeatId, BeatState>;
  relationships: Record<CharacterId, Relationship>;
  facts: Facts;
  knowledge: Record<string, ActorId[]>;
  threads: Thread[];
  events: StoryEvent[];
  pinned_event_ids: string[];
  ending_id: EndingId | null;
  memory: MemoryDigest | null;
  history: HistoryTurn[];
  acquainted: CharacterId[];
  mode: PlayMode;
  pending_suggestions: string[];
}

export interface ProposedEvent {
  id: string;
  kind: EventKind;
  text: string;
  actor: ActorId;
  known_to: ActorId[];
  source_ids: string[];
  player_quote: string;
}

export interface RelationshipDelta {
  character: CharacterId;
  metric: "rapport" | "trust";
  delta: number;
  evidence_id: string;
}

export interface FactUpdate {
  key: FactKey;
  value: string;
  evidence_id: string;
}

export interface KnowledgeAddition {
  fact_id: string;
  characters: ActorId[];
  evidence_id: string;
}

export interface ThreadUpdate {
  id: string;
  status: "open" | "resolved" | "cancelled";
  text: string;
  known_to: ActorId[];
  due_beat: BeatId | null;
  evidence_id: string;
}

export interface BeatUpdate {
  beat_id: BeatId;
  outcome: Exclude<BeatOutcome, "pending">;
  reason: string;
  evidence_id: string;
}

export interface StateUpdate {
  transition_id: string;
  new_events: ProposedEvent[];
  relationship_deltas: RelationshipDelta[];
  fact_updates: FactUpdate[];
  knowledge_additions: KnowledgeAddition[];
  thread_updates: ThreadUpdate[];
  beat_updates: BeatUpdate[];
  ending_id: EndingId | null;
}

export interface StoryTurn {
  schema_version: 1;
  base_revision: number;
  narration: string;
  suggestions: string[];
  state_update: StateUpdate;
}

export interface TransitionDef {
  id: string;
  time_delta: number;
  chapter_id?: string;
  location_id?: string;
  present?: ActorId[];
  scene_id?: string;
}

export interface Director {
  chapter_id: string;
  location_id: string;
  transitions: TransitionDef[];
  allowed_facts: { key: FactKey; values: string[] }[];
  resolvable_beats: BeatId[];
  eligible_disclosures: string[];
  available_endings: EndingId[];
  may_advance: boolean;
  crisis_allowed: boolean;
  notes: string[];
}

export interface ApplySuccess {
  ok: true;
  state: GameState;
  errors: [];
}

export interface ApplyFailure {
  ok: false;
  state: GameState;
  errors: string[];
}

export type ApplyResult = ApplySuccess | ApplyFailure;
