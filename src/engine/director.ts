import { CHAPTER_BY_ID, chapterIndex } from "../story/chapters";
import type { BeatId, BeatOutcome, Director, Facts, GameState, TransitionDef } from "./types";
import { FACT_KEYS } from "./types";
import { availableEndings } from "./endings";
import {
  chapterStartLocation,
  crisisAllowed,
  legalFactValues,
  nextChapterId,
  presentForChapter,
} from "./facts";

export function turnsInChapter(state: GameState): number {
  return state.history.filter((turn) => turn.chapter_id === state.chapter_id).length;
}

export function mayAdvance(state: GameState): boolean {
  if (state.chapter_id === "ch10" || state.ending_id) return false;
  const beats = CHAPTER_BY_ID[state.chapter_id]?.beats ?? [];
  const settled = beats.every((id) => state.beats[id].outcome !== "pending");
  return settled || turnsInChapter(state) >= 5;
}

export function eligibleDisclosures(state: GameState): string[] {
  const ids: string[] = [];
  if (chapterIndex(state.chapter_id) >= 5) ids.push("secret_jane_separation");
  if (state.facts.darcy_explanation === "received") ids.push("secret_georgiana");
  return ids;
}

export function allowedBeatOutcomes(state: GameState, facts: Facts, beatId: BeatId): BeatOutcome[] {
  if (state.beats[beatId].outcome !== "pending") return [];
  const chapterBeats = CHAPTER_BY_ID[state.chapter_id]?.beats ?? [];
  if (!chapterBeats.includes(beatId)) return [];
  if (beatId === "lydia_crisis" && !crisisAllowed(facts)) return ["averted", "not_applicable"];
  if (beatId === "pemberley_visit" && facts.pemberley_visit === "declined") return ["declined", "not_applicable"];
  if (beatId === "darcy_proposal" && (facts.collins_proposal === "accepted" || facts.elizabeth_commitment === "collins")) {
    return ["transformed", "declined", "not_applicable", "averted"];
  }
  return ["fulfilled", "transformed", "averted", "declined", "missed", "not_applicable"];
}

function directorNotes(state: GameState): string[] {
  const notes: string[] = [];
  const facts = state.facts;
  if (facts.collins_proposal === "accepted" || facts.elizabeth_commitment === "collins") {
    notes.push("Elizabeth is engaged to Mr Collins. Do not dissolve it, and do not make Mr Darcy her suitor.");
  }
  if (facts.lydia_risk === "averted" || facts.lydia_brighton === "prevented" || facts.lydia_status === "supervised") {
    notes.push("Lydia is effectively protected. Do not stage an elopement or a new escape.");
  }
  if (facts.pemberley_visit === "declined") {
    notes.push("Pemberley was declined. Do not place Elizabeth on the grounds.");
  }
  if (facts.wickham_account === "heard" || facts.wickham_account === "questioned") {
    notes.push("Wickham's story about the living is an allegation, not verified truth.");
  }
  if (facts.darcy_explanation !== "received") {
    notes.push("Do not tell Elizabeth about Georgiana's private history.");
  }
  if (facts.netherfield_stay === "elizabeth_stayed_home") {
    notes.push("Elizabeth did not stay at Netherfield. Do not invent that visit after the fact.");
  }
  if (facts.hunsford_journey === "declined") {
    notes.push("Elizabeth declined Hunsford. Later news must come by letter or in town.");
  }
  notes.push("A generic continue, advance, or 继续 never accepts a proposal, promise, or ending.");
  notes.push("Apply fact updates in dependency order. Brighton must be settled before a Pemberley fact.");
  return notes;
}

export function buildDirector(state: GameState): Director {
  const transitions: TransitionDef[] = [{ id: "stay", time_delta: 1, scene_id: "stay" }];
  const chapter = state.chapter_id;
  const advanceAllowed = mayAdvance(state);
  const next = nextChapterId(chapter);
  if (advanceAllowed && next) {
    const entered = state.facts;
    transitions.push({
      id: "advance_chapter",
      time_delta: 2,
      chapter_id: next,
      location_id: chapterStartLocation(next, entered),
      present: presentForChapter(next, entered),
      scene_id: next,
    });
  }

  if (chapter === "ch01") {
    transitions.push({
      id: "enter_assembly",
      time_delta: 1,
      location_id: "meryton_assembly",
      present: ["elizabeth", "jane", "lydia", "mrs_bennet", "charlotte", "bingley", "darcy", "caroline"],
      scene_id: "assembly",
    });
    transitions.push({
      id: "leave_assembly",
      time_delta: 1,
      location_id: "longbourn",
      present: ["elizabeth", "jane", "lydia", "mrs_bennet", "mr_bennet"],
      scene_id: "after_assembly",
    });
  }
  if (chapter === "ch02") {
    transitions.push({
      id: "walk_to_netherfield",
      time_delta: 1,
      location_id: "netherfield",
      present: ["elizabeth", "jane", "darcy", "bingley", "caroline"],
      scene_id: "netherfield",
    });
    transitions.push({
      id: "remain_at_longbourn",
      time_delta: 1,
      location_id: "longbourn",
      present: ["elizabeth", "mrs_bennet", "mr_bennet", "lydia"],
      scene_id: "longbourn_wait",
    });
    transitions.push({
      id: "return_longbourn",
      time_delta: 1,
      location_id: "longbourn",
      present: ["elizabeth", "jane", "mrs_bennet", "mr_bennet"],
      scene_id: "return",
    });
  }
  if (chapter === "ch03") {
    transitions.push({
      id: "go_meryton",
      time_delta: 1,
      location_id: "meryton",
      present: ["elizabeth", "lydia", "wickham", "jane"],
      scene_id: "meryton",
    });
    transitions.push({
      id: "attend_ball",
      time_delta: 1,
      location_id: "netherfield_ballroom",
      present: ["elizabeth", "jane", "darcy", "bingley", "wickham", "collins", "lydia", "caroline"],
      scene_id: "ball",
    });
    transitions.push({
      id: "decline_ball",
      time_delta: 1,
      location_id: "longbourn",
      present: ["elizabeth", "jane", "mr_bennet"],
      scene_id: "no_ball",
    });
  }
  if (chapter === "ch05" || chapter === "ch06") {
    transitions.push({
      id: "travel_hunsford",
      time_delta: 2,
      location_id: "hunsford",
      present: presentForChapter("ch05", state.facts),
      scene_id: "hunsford",
    });
    transitions.push({
      id: "decline_hunsford",
      time_delta: 1,
      location_id: "longbourn",
      present: ["elizabeth", "jane", "mr_bennet", "mrs_bennet"],
      scene_id: "stay_home",
    });
    transitions.push({
      id: "walk_rosings",
      time_delta: 1,
      location_id: "rosings",
      present: ["elizabeth", "darcy", "lady_catherine", "fitzwilliam", "collins"],
      scene_id: "rosings",
    });
  }
  if (chapter === "ch07") {
    const brightonSettled = state.facts.lydia_brighton === "permitted" || state.facts.lydia_brighton === "prevented";
    if (brightonSettled && state.facts.pemberley_visit !== "declined" && state.facts.pemberley_visit !== "visited") {
      transitions.push({
        id: "travel_pemberley",
        time_delta: 2,
        location_id: "pemberley",
        present: ["elizabeth", "mr_gardiner", "mrs_gardiner", "reynolds", "darcy"],
        scene_id: "pemberley",
      });
      transitions.push({
        id: "decline_pemberley",
        time_delta: 1,
        location_id: "lambton",
        present: ["elizabeth", "mr_gardiner", "mrs_gardiner"],
        scene_id: "no_pemberley",
      });
    }
  }
  if (chapter === "ch08") {
    transitions.push({
      id: "search_with_gardiners",
      time_delta: 1,
      location_id: "longbourn",
      present: ["elizabeth", "mr_gardiner", "mrs_gardiner", "jane", "mr_bennet"],
      scene_id: "search",
    });
    transitions.push({
      id: "return_longbourn",
      time_delta: 1,
      location_id: "longbourn",
      present: ["elizabeth", "jane", "mr_bennet", "mrs_bennet"],
      scene_id: "longbourn",
    });
  }
  if (chapter === "ch09") {
    transitions.push({
      id: "receive_callers",
      time_delta: 1,
      location_id: "longbourn",
      present: ["elizabeth", "jane", "bingley", "darcy"],
      scene_id: "callers",
    });
    transitions.push({
      id: "decline_audience",
      time_delta: 1,
      location_id: "longbourn",
      present: ["elizabeth", "jane"],
      scene_id: "no_audience",
    });
  }

  const allowed = FACT_KEYS.flatMap((key) => {
    const values = legalFactValues(state.chapter_id, state.facts, key);
    return values.length ? [{ key, values }] : [];
  });

  const resolvable = (CHAPTER_BY_ID[chapter]?.beats ?? []).filter((beat) => state.beats[beat].outcome === "pending");

  return {
    chapter_id: chapter,
    location_id: state.location_id,
    transitions,
    allowed_facts: allowed,
    resolvable_beats: resolvable,
    eligible_disclosures: eligibleDisclosures(state),
    available_endings: availableEndings(state),
    may_advance: advanceAllowed,
    crisis_allowed: crisisAllowed(state.facts),
    notes: directorNotes(state),
  };
}
