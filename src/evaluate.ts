import { fill, texts, type AreaId, type PeriodId, type PreferenceId, type ProgramId, type SymptomId } from "./texts";

export const PERIOD_IDS: PeriodId[] = ["4w", "12w", "24w"];
export const AREA_IDS: AreaId[] = ["chin", "arm", "thighAbdomen"];
export const SYMPTOM_IDS: SymptomId[] = [
  "digestion",
  "fatigue",
  "sleep",
  "stress",
  "menstrual",
  "coldHeat",
];
export const PREFERENCE_IDS: PreferenceId[] = ["weightOnly", "careTogether"];

export const PERIOD_PERCENT: Record<PeriodId, { ratio: number; percent: string }> = {
  "4w": { ratio: 0.03, percent: "3%" },
  "12w": { ratio: 0.1, percent: "10%" },
  "24w": { ratio: 0.2, percent: "20%" },
};

export const QUESTION_KEYS = ["weight", "period", "symptoms", "preference", "areas"] as const;
export const TOTAL = QUESTION_KEYS.length;

export type Answers = {
  weightKg?: number;
  period?: PeriodId;
  areas?: AreaId[];
  areasNone?: boolean;
  symptoms?: SymptomId[];
  symptomsNone?: boolean;
  preference?: PreferenceId;
};

export type CardKind = ProgramId | "lineYakchim";

export type CardVariant = "recommended" | "added";

export type ResultCard = {
  id: CardKind;
  name: string;
  explain: string;
  variant: CardVariant;
  badge: string;
};

export type Evaluation = {
  program: ProgramId;
  cards: ResultCard[];
  symptomLabels: string[];
  areaLabels: string[];
};

export function parseWeight(raw: string): number | null {
  const trimmed = raw.trim().replace(/,/g, "");
  if (trimmed === "") return null;
  const value = Number(trimmed);
  if (!Number.isFinite(value) || value <= 0 || value > 300) return null;
  return Math.round(value * 10) / 10;
}

export function formatKg(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function expectedLossKg(weightKg: number, period: PeriodId): number {
  return Math.round(weightKg * PERIOD_PERCENT[period].ratio * 10) / 10;
}

export function estimateItems(weightKg: number): { period: PeriodId; line: string }[] {
  return PERIOD_IDS.map((period) => ({
    period,
    line: fill(texts.estimate.item, {
      period: texts.questions.period.options[period],
      kg: formatKg(expectedLossKg(weightKg, period)),
      percent: PERIOD_PERCENT[period].percent,
    }),
  }));
}

export function resultEstimateLine(weightKg: number, period: PeriodId): string {
  return fill(texts.estimate.resultLine, {
    weight: formatKg(weightKg),
    period: texts.questions.period.options[period],
    kg: formatKg(expectedLossKg(weightKg, period)),
    percent: PERIOD_PERCENT[period].percent,
  });
}

export function toggleExclusiveNone<T extends string>(
  current: T[],
  _noneSelected: boolean,
  id: T | "none",
): { values: T[]; none: boolean } {
  if (id === "none") {
    return { values: [], none: true };
  }
  const value = id as T;
  const next = current.includes(value) ? current.filter((item) => item !== value) : [...current, value];
  return { values: next, none: false };
}

export function evaluate(answers: Answers): Evaluation {
  const symptoms = answers.symptoms ?? [];
  const areas = answers.areas ?? [];
  const carePreference = answers.preference === "careTogether";
  // 불편한 점을 1개 이상 고르거나(해당 없음 제외), 케어하며 다이어트하고 싶으면 프리미엄. 아니면 스탠다드.
  const program: ProgramId = carePreference || symptoms.length >= 1 ? "premium" : "standard";
  const programCopy = texts.programs[program];

  const cards: ResultCard[] = [
    {
      id: program,
      name: programCopy.name,
      explain: programCopy.explain,
      variant: "recommended",
      badge: texts.badges.recommended,
    },
  ];

  if (areas.length > 0) {
    cards.push({
      id: "lineYakchim",
      name: texts.lineYakchim.name,
      explain: texts.lineYakchim.explain,
      variant: "added",
      badge: texts.badges.added,
    });
  }

  return {
    program,
    cards,
    symptomLabels: symptoms.map((id) => texts.questions.symptoms.options[id]),
    areaLabels: areas.map((id) => texts.questions.areas.options[id]),
  };
}
