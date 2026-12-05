import type { Locale } from "../locale";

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

export const RAPPORT_LABELS: Record<Locale, readonly string[]> = {
  en: ["Hostile", "Cool", "Reserved", "Civil", "Friendly", "Warm", "Devoted"],
  "zh-Hans": ["疏冷", "冷淡", "矜持", "客气", "和睦", "亲近", "深契"],
  "zh-Hant": ["疏冷", "冷淡", "矜持", "客氣", "和睦", "親近", "深契"],
  ja: ["敵対", "冷淡", "控えめ", "礼儀正しい", "好意", "親しみ", "深い敬意"],
  es: ["Hostil", "Frío", "Reservado", "Cortés", "Amable", "Cálido", "Devoto"],
};

export const TRUST_LABELS: Record<Locale, readonly string[]> = {
  en: ["Closed", "Guarded", "Slight", "Measured", "Growing", "Confiding", "Assured"],
  "zh-Hans": ["全无", "戒备", "微许", "有度", "渐增", "肯谈", "深信"],
  "zh-Hant": ["全無", "戒備", "微許", "有度", "漸增", "肯談", "深信"],
  ja: ["閉ざす", "警戒", "わずか", "ほどほど", "増しつつある", "打ち明ける", "揺るがない"],
  es: ["Cerrada", "Cautelosa", "Leve", "Medida", "Creciente", "Confiada", "Segura"],
};
