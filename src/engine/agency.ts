import type { EndingId, FactKey } from "./types";

const GENERIC =
  /^(continue|advance|go on|next|proceed|继续|接着|继续下去|往下|下一步)$/i;

export function isGenericAdvance(action: string): boolean {
  return GENERIC.test(action.trim());
}

export function quoteSupports(action: string, quote: string): boolean {
  const q = quote.trim();
  if (!q || isGenericAdvance(action)) return false;
  if (!action.includes(q)) return false;
  if (/[\u3400-\u9fff]/.test(q)) return [...q].length >= 2;
  return q.length >= 4;
}

function haystack(action: string, quote: string): string {
  return `${quote}\n${action}`.toLowerCase();
}

export function factNeedsConsent(key: FactKey, value: string): boolean {
  if (key === "darcy_explanation") return value === "received" || value === "declined";
  if (key === "collins_proposal" || key === "darcy_proposal") {
    return value === "accepted" || value === "refused" || value === "deferred";
  }
  if (key === "pemberley_visit") return value === "declined" || value === "visited";
  if (key === "lydia_brighton") return value === "permitted" || value === "prevented";
  if (key === "hunsford_journey") return value === "accepted" || value === "declined";
  if (key === "netherfield_stay") return value === "elizabeth_went" || value === "elizabeth_stayed_home";
  if (key === "ball_attended") return value === "attended" || value === "declined";
  if (key === "elizabeth_commitment" || key === "elizabeth_marriage" || key === "household_plan") {
    return true;
  }
  return false;
}

export function quoteFitsFact(key: FactKey, value: string, quote: string, action: string): boolean {
  const hay = haystack(action, quote);
  if (key === "collins_proposal" && value === "accepted") {
    return /accept|marry|yes|答应|嫁|同意/.test(hay) && !/refuse|not marry|不会嫁|拒绝|不嫁/.test(hay);
  }
  if (key === "collins_proposal" && value === "refused") {
    return /refuse|decline|not marry|will not|拒绝|不嫁|不会嫁/.test(hay);
  }
  if (key === "darcy_proposal" && value === "accepted") {
    return /accept|marry|yes|答应|嫁|愿意/.test(hay) && !/refuse|not marry|拒绝|不嫁|不会嫁/.test(hay);
  }
  if (key === "darcy_proposal" && value === "refused") {
    return /refuse|decline|will not|not marry|拒绝|不嫁|不会/.test(hay);
  }
  if (key === "elizabeth_commitment" && value === "collins") return /collins|柯林斯/.test(hay);
  if (key === "elizabeth_commitment" && value === "darcy") return /darcy|达西/.test(hay);
  if (key === "elizabeth_commitment" && value === "wickham") return /wickham|韦翰|威克姆/.test(hay);
  if (key === "elizabeth_marriage" && value === "collins") return /collins|柯林斯|marry|嫁/.test(hay);
  if (key === "elizabeth_marriage" && value === "darcy") return /darcy|达西|marry|嫁/.test(hay);
  if (key === "elizabeth_marriage" && value === "wickham") return /wickham|韦翰|威克姆|marry|嫁/.test(hay);
  if (key === "lydia_brighton" && value === "prevented") {
    return /lydia|丽迪雅|keep|supervision|not go|stay|不准|留下|监督|不许/.test(hay);
  }
  if (key === "lydia_brighton" && value === "permitted") {
    return /lydia|丽迪雅|brighton|布莱顿|let her|allow|允许|准她/.test(hay);
  }
  if (key === "pemberley_visit" && value === "declined") {
    return /pemberley|彭伯里|not go|decline|不去|谢绝/.test(hay);
  }
  if (key === "pemberley_visit" && value === "visited") {
    return /pemberley|彭伯里|visit|go in|see the house|参观|进去|去看/.test(hay);
  }
  if (key === "darcy_explanation" && value === "received") {
    return /letter|read|explain|account|信|读|解释|说法/.test(hay);
  }
  if (key === "darcy_explanation" && value === "declined") {
    return /not read|refuse the letter|不读|不看/.test(hay);
  }
  return true;
}

export function quoteFitsEnding(id: EndingId, quote: string, action: string): boolean {
  const hay = haystack(action, quote);
  switch (id) {
    case "earned_understanding":
      return /darcy|达西/.test(hay) && /accept|marry|choose him|嫁|答应|愿意/.test(hay) && !/refuse|拒绝|不嫁/.test(hay);
    case "prudent_match":
      return /collins|柯林斯/.test(hay) && /accept|marry|嫁|答应/.test(hay);
    case "uncertain_promises":
      return /wickham|韦翰|威克姆/.test(hay);
    case "own_course":
      return /unmarried|my own|remain single|independent|不嫁|自己|独身|不婚/.test(hay);
    case "open_courtship":
      return /more time|not yet|acquaintance|no promise|从容|尚未|再等等|不急/.test(hay);
    default:
      return false;
  }
}
