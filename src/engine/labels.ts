export type MeterBand = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export function meterBand(value: number): MeterBand {
  if (value <= 15) return 0;
  if (value <= 30) return 1;
  if (value <= 45) return 2;
  if (value <= 60) return 3;
  if (value <= 75) return 4;
  if (value <= 88) return 5;
  return 6;
}

export const RAPPORT_LABELS = {
  en: ["Hostile", "Cool", "Reserved", "Civil", "Friendly", "Warm", "Devoted"],
  zh: ["疏冷", "冷淡", "矜持", "客气", "和睦", "亲近", "深契"],
} as const;

export const TRUST_LABELS = {
  en: ["Closed", "Guarded", "Slight", "Measured", "Growing", "Confiding", "Assured"],
  zh: ["全无", "戒备", "微许", "有度", "渐增", "肯谈", "深信"],
} as const;
