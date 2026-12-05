import { chapterIndex, NEXT_CHAPTER } from "../story/chapters";
import type { ActorId, Facts, FactKey } from "./types";
import { FACT_VALUES } from "./types";

export function crisisAllowed(facts: Facts): boolean {
  return (
    facts.lydia_risk !== "averted" &&
    facts.lydia_brighton !== "prevented" &&
    facts.lydia_status !== "supervised" &&
    facts.wickham_commitment !== "exposed"
  );
}

export function legalFactValues(chapterId: string, draft: Facts, key: FactKey): string[] {
  const chapter = chapterIndex(chapterId);
  const current = draft[key];
  switch (key) {
    case "netherfield_stay": {
      if (chapter < 2 || chapter > 4) return [];
      if (current === "not_begun") return ["jane_invited", "elizabeth_went", "elizabeth_stayed_home"];
      if (current === "jane_invited") return ["elizabeth_went", "elizabeth_stayed_home", "concluded"];
      if (current === "elizabeth_went" || current === "elizabeth_stayed_home") return ["concluded"];
      return [];
    }
    case "wickham_account": {
      if (chapter < 3) return [];
      if (current === "unheard") return ["heard", "questioned"];
      if (current === "heard") return ["questioned", "contradicted"];
      if (current === "questioned") return ["contradicted"];
      return [];
    }
    case "ball_attended": {
      if (chapter < 3 || chapter > 4) return [];
      if (current === "not_held") return ["invited", "attended", "declined"];
      if (current === "invited") return ["attended", "declined"];
      return [];
    }
    case "wickham_commitment": {
      if (chapter < 3) return [];
      if (current === "engaged_lydia" || current === "exposed") return [];
      if (chapter >= 8 && (current === "none" || current === "courting_elizabeth")) {
        return ["courting_lydia", "exposed"];
      }
      if (current === "none") return ["courting_elizabeth", "exposed"];
      if (current === "courting_elizabeth") return ["exposed"];
      if (current === "courting_lydia") return ["engaged_lydia", "exposed"];
      return [];
    }
    case "collins_proposal": {
      if (chapter < 4) return [];
      if (current === "accepted" || current === "refused") return [];
      if (current === "none") return ["pending", "accepted", "refused", "deferred"];
      if (current === "pending" || current === "deferred") return ["accepted", "refused", "deferred", "pending"];
      return [];
    }
    case "charlotte_collins": {
      if (chapter < 4) return [];
      if (
        draft.collins_proposal === "accepted" ||
        draft.elizabeth_commitment === "collins" ||
        draft.elizabeth_marriage === "collins"
      ) {
        return [];
      }
      if (current === "unattached") return ["engaged"];
      if (current === "engaged") return ["married"];
      return [];
    }
    case "elizabeth_commitment": {
      if (chapter < 4) return [];
      const locked =
        draft.collins_proposal === "accepted" ||
        draft.elizabeth_marriage === "collins" ||
        current === "collins";
      if (locked) return current === "collins" ? [] : ["collins"];
      if (current === "darcy" || current === "wickham") return [];
      if (current === "none" || current === "open_courtship") {
        const options: string[] = [];
        if (draft.collins_proposal === "accepted") options.push("collins");
        if (draft.darcy_proposal === "accepted" || chapter >= 10) options.push("darcy");
        if (chapter >= 3) options.push("wickham");
        if (chapter >= 10) options.push("open_courtship");
        return options.filter((option) => option !== current);
      }
      return [];
    }
    case "elizabeth_marriage": {
      if (current !== "unmarried") return [];
      const options: string[] = [];
      if (draft.elizabeth_commitment === "collins" || draft.collins_proposal === "accepted") options.push("collins");
      if (draft.elizabeth_commitment === "darcy" || draft.darcy_proposal === "accepted") options.push("darcy");
      if (draft.elizabeth_commitment === "wickham") options.push("wickham");
      return options;
    }
    case "jane_bingley": {
      if (current === "married" || current === "declined") return [];
      if (chapter >= 4 && current === "acquainted") return ["attached", "separated"];
      if (chapter >= 4 && current === "attached") return ["separated", "engaged"];
      if (current === "separated" && chapter >= 9) return ["engaged", "attached", "declined"];
      if (current === "engaged" && chapter >= 9) return ["married"];
      return [];
    }
    case "hunsford_journey": {
      if (chapter < 5 || chapter > 7) return [];
      if (current === "declined" || current === "arrived") return [];
      if (current === "accepted") return ["arrived"];
      if (current === "not_offered") return ["offered", "accepted", "declined"];
      if (current === "offered") return ["accepted", "declined"];
      return [];
    }
    case "darcy_proposal": {
      if (chapter < 6) return [];
      if (draft.collins_proposal === "accepted" || draft.elizabeth_commitment === "collins") {
        return current === "none" ? ["withheld"] : [];
      }
      if (current === "none") return ["pending", "accepted", "refused", "deferred", "withheld"];
      if (current === "pending" || current === "deferred") return ["accepted", "refused", "deferred"];
      if (current === "refused" && chapter >= 10) return ["accepted"];
      return [];
    }
    case "darcy_explanation": {
      if (chapter < 6) return [];
      if (current === "none") return ["offered", "received", "declined"];
      if (current === "offered") return ["received", "declined"];
      return [];
    }
    case "lydia_brighton": {
      if (chapter < 7) return [];
      if (current === "prevented" || current === "permitted") return [];
      if (current === "not_offered") return ["offered", "permitted", "prevented"];
      if (current === "offered") return ["permitted", "prevented"];
      return [];
    }
    case "lydia_risk": {
      if (current === "averted") return [];
      if (draft.lydia_brighton === "prevented" && (current === "latent" || current === "open")) return ["averted"];
      if (chapter >= 7 && current === "latent" && draft.lydia_brighton === "permitted") return ["open"];
      if (chapter >= 8 && crisisAllowed(draft) && current === "open") return ["realized", "averted"];
      return [];
    }
    case "lydia_status": {
      if (current === "supervised" || current === "married_wickham") return [];
      if (draft.lydia_risk === "averted" || draft.lydia_brighton === "prevented") {
        if (current === "home" || current === "brighton") return ["supervised"];
        return [];
      }
      if (chapter >= 7 && current === "home" && draft.lydia_brighton === "permitted") return ["brighton"];
      if (chapter >= 8 && crisisAllowed(draft) && (current === "home" || current === "brighton")) return ["eloped"];
      if (chapter >= 8 && current === "eloped") return ["married_wickham"];
      return [];
    }
    case "pemberley_visit": {
      if (chapter < 7) return [];
      if (current === "declined" || current === "visited") return [];
      const brightonSettled = draft.lydia_brighton === "permitted" || draft.lydia_brighton === "prevented";
      if (!brightonSettled && current === "unavailable") return [];
      if (current === "unavailable") return ["offered", "declined"];
      if (current === "offered") return ["declined", "visited"];
      return [];
    }
    case "household_plan": {
      if (chapter < 9) return [];
      return FACT_VALUES.household_plan.filter((value) => value !== current);
    }
    default:
      return [];
  }
}

export function invariantErrors(previous: Facts, next: Facts): string[] {
  const errors: string[] = [];
  if (previous.collins_proposal === "accepted" && next.collins_proposal !== "accepted") {
    errors.push("invariant: collins_binding");
  }
  if (previous.elizabeth_marriage !== "unmarried" && next.elizabeth_marriage !== previous.elizabeth_marriage) {
    errors.push("invariant: marriage_binding");
  }
  if (previous.lydia_risk === "averted" && next.lydia_risk !== "averted") {
    errors.push("invariant: lydia_averted");
  }
  if (previous.lydia_brighton === "prevented" && next.lydia_brighton !== "prevented") {
    errors.push("invariant: lydia_prevented");
  }
  if (previous.pemberley_visit === "declined" && next.pemberley_visit !== "declined") {
    errors.push("invariant: pemberley_declined");
  }
  if (
    (next.lydia_risk === "averted" || next.lydia_brighton === "prevented" || next.lydia_status === "supervised") &&
    (next.lydia_status === "eloped" || next.lydia_risk === "realized")
  ) {
    errors.push("invariant: lydia_crisis_blocked");
  }
  if (
    (next.charlotte_collins === "engaged" || next.charlotte_collins === "married") &&
    (next.collins_proposal === "accepted" || next.elizabeth_marriage === "collins")
  ) {
    errors.push("invariant: charlotte_and_elizabeth");
  }
  if (next.elizabeth_commitment === "collins" && next.collins_proposal !== "accepted") {
    errors.push("invariant: commitment_collins");
  }
  if (
    (next.elizabeth_commitment === "darcy" || next.elizabeth_marriage === "darcy") &&
    (next.collins_proposal === "accepted" || next.elizabeth_marriage === "collins" || next.elizabeth_commitment === "collins")
  ) {
    errors.push("invariant: collins_blocks_darcy");
  }
  if (next.elizabeth_marriage === "darcy") {
    if (next.elizabeth_commitment !== "darcy") errors.push("invariant: commitment_darcy");
    if (next.darcy_proposal !== "accepted") errors.push("invariant: marriage_darcy");
  }
  if (next.elizabeth_marriage === "wickham" && next.elizabeth_commitment !== "wickham") {
    errors.push("invariant: commitment_wickham");
  }
  if (next.elizabeth_marriage === "collins") {
    if (next.elizabeth_commitment !== "collins") errors.push("invariant: commitment_collins");
    if (next.collins_proposal !== "accepted") errors.push("invariant: marriage_collins");
  }
  return errors;
}

export function applyChapterEntry(chapterId: string, facts: Facts): Facts {
  const next: Facts = { ...facts };
  if (chapterId === "ch02" && next.netherfield_stay === "not_begun") next.netherfield_stay = "jane_invited";
  if (chapterId === "ch03" && next.ball_attended === "not_held") next.ball_attended = "invited";
  if (chapterId === "ch04" && next.jane_bingley === "acquainted") next.jane_bingley = "attached";
  if (chapterId === "ch05" && next.hunsford_journey === "not_offered") next.hunsford_journey = "offered";
  if (chapterId === "ch07" && next.lydia_brighton === "not_offered") next.lydia_brighton = "offered";
  return next;
}

export function chapterStartLocation(chapterId: string, facts: Facts): string {
  if ((chapterId === "ch05" || chapterId === "ch06") && facts.hunsford_journey === "declined") return "longbourn";
  if (chapterId === "ch08" && (facts.lydia_risk === "averted" || facts.lydia_brighton === "prevented")) {
    return "longbourn";
  }
  if (chapterId === "ch08") return "lambton";
  if (chapterId === "ch05" || chapterId === "ch06") return "hunsford";
  return "longbourn";
}

export function presentForChapter(chapterId: string, facts: Facts): ActorId[] {
  switch (chapterId) {
    case "ch01":
      return ["elizabeth", "jane", "mrs_bennet", "mr_bennet", "lydia", "charlotte"];
    case "ch02":
      return facts.netherfield_stay === "elizabeth_went"
        ? ["elizabeth", "jane", "darcy", "bingley", "caroline"]
        : ["elizabeth", "jane", "mrs_bennet", "mr_bennet"];
    case "ch03":
      return ["elizabeth", "jane", "lydia", "collins", "wickham"];
    case "ch04":
      return ["elizabeth", "collins", "mrs_bennet", "mr_bennet", "jane", "charlotte"];
    case "ch05":
    case "ch06":
      return facts.hunsford_journey === "declined"
        ? ["elizabeth", "jane", "mr_bennet"]
        : ["elizabeth", "charlotte", "collins", "lady_catherine", "darcy", "fitzwilliam"];
    case "ch07":
      return ["elizabeth", "mr_gardiner", "mrs_gardiner", "jane"];
    case "ch08":
      return ["elizabeth", "jane", "mr_bennet", "mrs_bennet", "mr_gardiner"];
    case "ch09":
      return ["elizabeth", "jane", "bingley", "lady_catherine", "mr_bennet"];
    default:
      return ["elizabeth", "jane", "mr_bennet", "darcy"];
  }
}

export function nextChapterId(chapterId: string): string | null {
  return NEXT_CHAPTER[chapterId] ?? null;
}

export function isFactValue(key: FactKey, value: string): boolean {
  return (FACT_VALUES[key] as readonly string[]).includes(value);
}
