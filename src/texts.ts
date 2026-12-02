import raw from "./texts.json";

export type PeriodId = "4w" | "12w" | "24w";
export type AreaId = "chin" | "arm" | "thighAbdomen";
export type SymptomId = "digestion" | "fatigue" | "sleep" | "stress" | "menstrual" | "coldHeat";
export type PreferenceId = "weightOnly" | "careTogether";
export type ProgramId = "standard" | "premium";

export type PriceByPeriod = Record<PeriodId, { label: string; amount: string; discount?: string }>;

export type LineAreaCopy = {
  name: string;
  once: string;
  pack: string;
};

export type Texts = {
  meta: { title: string };
  brand: { clinic: string; phone: string; phoneTel: string };
  start: { title: string; description: string; button: string };
  nav: { back: string; next: string; restart: string; progress: string };
  questions: {
    weight: { text: string; unit: string; placeholder: string; invalid: string };
    period: { text: string; options: Record<PeriodId, string> };
    areas: { text: string; hint: string; none: string; options: Record<AreaId, string> };
    symptoms: { text: string; hint: string; none: string; options: Record<SymptomId, string> };
    preference: { text: string; options: Record<PreferenceId, string> };
  };
  estimate: {
    heading: string;
    item: string;
    note: string;
    resultLine: string;
  };
  result: {
    basedOn: string;
    recommend: string;
    periodHeading: string;
    symptomsHeading: string;
    tapHint: string;
    premiumHint: string;
  };
  programs: Record<
    ProgramId,
    {
      name: string;
      explain: string;
      detailBody: string;
      composition: string;
      priceKind: string;
      prices: PriceByPeriod;
    }
  >;
  lineYakchim: {
    name: string;
    product: string;
    subtitle: string;
    explain: string;
    features: string[];
    pickedHeading: string;
    areas: Record<AreaId, LineAreaCopy>;
    disclaimer: string;
  };
  badges: { recommended: string; added: string; picked: string };
  card: { detailHint: string };
  footer: { consult: string; clinicLine: string };
  details: { pricesHeading: string; compositionHeading: string; comingSoon: string; discountOff: string; placeholderNote: string };
};

export const texts: Texts = raw as Texts;

/** Replaces {name} placeholders. Unknown placeholders are left as written. */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : whole,
  );
}
