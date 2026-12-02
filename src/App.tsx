import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ProgramCard } from "./components/ProgramCard";
import {
  AREA_IDS,
  PERIOD_IDS,
  PREFERENCE_IDS,
  SYMPTOM_IDS,
  TOTAL,
  estimateItems,
  evaluate,
  parseWeight,
  resultEstimateLine,
  toggleExclusiveNone,
  type Answers,
  type CardKind,
  type Evaluation,
} from "./evaluate";
import { RichText } from "./RichText";
import { fill, texts, type AreaId, type PeriodId } from "./texts";
import { BRAND, BRAND_DARK, CHOICE_BORDER, DISABLED_BG, SOFT_BLUE, theme } from "./theme";

type StepKey = (typeof import("./evaluate").QUESTION_KEYS)[number];

const STEPS: StepKey[] = ["weight", "period", "symptoms", "preference", "areas"];

export default function App(): ReactNode {
  const [step, setStep] = useState<number>(-1);
  const [answers, setAnswers] = useState<Answers>({});
  const [weightText, setWeightText] = useState<string>("");
  const [locked, setLocked] = useState<boolean>(false);
  const [detail, setDetail] = useState<CardKind | null>(null);
  const advanceTimer = useRef<number | null>(null);

  const clearAdvanceTimer = useCallback((): void => {
    if (advanceTimer.current !== null) {
      window.clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (advanceTimer.current !== null) window.clearTimeout(advanceTimer.current);
    };
  }, []);

  const inQuestion = step >= 0 && step < TOTAL;
  const stepKey = inQuestion ? STEPS[step] : null;
  const parsedWeight = parseWeight(weightText);
  const result = useMemo((): Evaluation | null => {
    if (step < TOTAL) return null;
    return evaluate(answers);
  }, [step, answers]);

  const goTo = useCallback(
    (next: number): void => {
      clearAdvanceTimer();
      setLocked(false);
      setDetail(null);
      setStep(next);
    },
    [clearAdvanceTimer],
  );

  const onStart = useCallback((): void => goTo(0), [goTo]);
  const onBack = useCallback((): void => {
    if (detail) {
      setDetail(null);
      return;
    }
    if (step <= 0) goTo(-1);
    else goTo(step - 1);
  }, [detail, goTo, step]);
  const onResultBack = useCallback((): void => goTo(TOTAL - 1), [goTo]);
  const onRestart = useCallback((): void => {
    setAnswers({});
    setWeightText("");
    goTo(-1);
  }, [goTo]);

  const autoAdvance = useCallback(
    (patch: Answers): void => {
      if (locked) return;
      setLocked(true);
      setAnswers((prev) => ({ ...prev, ...patch }));
      clearAdvanceTimer();
      advanceTimer.current = window.setTimeout((): void => {
        setLocked(false);
        setStep((current) => current + 1);
        advanceTimer.current = null;
      }, 160);
    },
    [clearAdvanceTimer, locked],
  );

  const appStyle: CSSProperties = {
    width: "100%",
    maxWidth: 680,
    margin: "0 auto",
    minHeight: "100%",
    padding: "16px 20px 24px",
    display: "flex",
    flexDirection: "column",
    boxSizing: "border-box",
    fontFamily: theme.font.family,
    color: theme.text.primary,
    background: theme.bg.base,
    wordBreak: "keep-all",
  };

  const primaryStyle: CSSProperties = {
    width: "100%",
    maxWidth: 360,
    minHeight: 64,
    border: 0,
    borderRadius: 20,
    background: BRAND,
    color: theme.text.onColor,
    fontFamily: theme.font.family,
    fontSize: 22,
    fontWeight: theme.weight.semibold,
    cursor: "pointer",
    boxShadow: "0 8px 28px rgba(30, 111, 255, 0.12)",
  };

  const secondaryStyle: CSSProperties = {
    minHeight: 64,
    minWidth: 96,
    padding: "0 18px",
    borderRadius: 20,
    border: `2px solid ${BRAND}`,
    background: theme.bg.elevated,
    color: BRAND,
    fontFamily: theme.font.family,
    fontSize: 22,
    fontWeight: theme.weight.semibold,
    cursor: "pointer",
    flex: "0 1 auto",
  };

  const backStyle: CSSProperties = {
    minHeight: 48,
    minWidth: 72,
    padding: "0 16px",
    fontSize: 18,
    fontWeight: theme.weight.semibold,
    color: theme.text.secondary,
    border: 0,
    borderRadius: 14,
    background: "transparent",
    fontFamily: theme.font.family,
    cursor: "pointer",
  };

  const questionTitle: CSSProperties = {
    margin: 0,
    fontSize: "clamp(26px, 6.4vw, 34px)",
    lineHeight: 1.4,
    fontWeight: theme.weight.semibold,
    letterSpacing: "-0.03em",
    wordBreak: "keep-all",
    textAlign: "center",
    color: theme.text.primary,
  };

  function choiceStyle(selected: boolean, opts?: { single?: boolean; compact?: boolean }): CSSProperties {
    return {
      minHeight: opts?.single ? 72 : 64,
      padding: "14px 16px",
      borderRadius: 18,
      border: `2px solid ${selected ? BRAND : CHOICE_BORDER}`,
      background: selected ? BRAND : theme.bg.elevated,
      color: selected ? theme.text.onColor : theme.text.primary,
      fontFamily: theme.font.family,
      fontSize: opts?.compact ? 18 : 20,
      lineHeight: 1.4,
      fontWeight: theme.weight.semibold,
      cursor: "pointer",
      boxShadow: selected ? "0 8px 28px rgba(30, 111, 255, 0.12)" : "none",
      userSelect: "none",
      wordBreak: "keep-all",
    };
  }

  const nextButton = (enabled: boolean, onClick: () => void): ReactNode => (
    <button
      type="button"
      data-testid="next-button"
      disabled={!enabled}
      onClick={onClick}
      style={{
        ...primaryStyle,
        margin: "0 auto",
        display: "block",
        background: enabled ? BRAND : DISABLED_BG,
        cursor: enabled ? "pointer" : "default",
        boxShadow: enabled ? primaryStyle.boxShadow : "none",
      }}
    >
      {texts.nav.next}
    </button>
  );

  const clinicFooter = (
    <div
      style={{
        width: "100%",
        marginTop: 8,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
        textAlign: "center",
      }}
    >
      <p style={{ margin: 0, fontSize: 15, lineHeight: 1.55, color: theme.text.secondary, wordBreak: "keep-all" }}>
        <RichText text={texts.footer.consult} />
      </p>
      <a
        href={`tel:${texts.brand.phoneTel}`}
        style={{
          fontSize: 16,
          fontWeight: theme.weight.semibold,
          color: BRAND_DARK,
          textDecoration: "none",
        }}
      >
        {texts.footer.clinicLine}
      </a>
    </div>
  );

  let body: ReactNode = null;

  if (detail && result) {
    body = renderDetail(detail, result, answers, onBack, clinicFooter, backStyle);
  } else if (step < 0) {
    body = (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          gap: 28,
          padding: "8px 0 12px",
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: "clamp(30px, 7.2vw, 38px)",
            lineHeight: 1.35,
            fontWeight: theme.weight.semibold,
            letterSpacing: "-0.03em",
            wordBreak: "keep-all",
            color: theme.text.primary,
          }}
        >
          <RichText text={texts.start.title} />
        </h1>
        <p
          style={{
            margin: 0,
            fontSize: 18,
            lineHeight: 1.65,
            color: theme.text.secondary,
            wordBreak: "keep-all",
            maxWidth: "22em",
          }}
        >
          <RichText text={texts.start.description} />
        </p>
        <button type="button" data-testid="start-button" style={primaryStyle} onClick={onStart}>
          {texts.start.button}
        </button>
      </div>
    );
  } else if (stepKey === "weight") {
    const items = parsedWeight !== null ? estimateItems(parsedWeight) : [];
    body = (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 22,
          padding: "8px 0 12px",
          minHeight: 0,
        }}
      >
        <h2 style={questionTitle}>
          <RichText text={texts.questions.weight.text} />
        </h2>
        <label
          style={{
            display: "flex",
            alignItems: "baseline",
            justifyContent: "center",
            gap: 8,
          }}
        >
          <input
            type="text"
            inputMode="decimal"
            pattern="[0-9]*"
            autoComplete="off"
            value={weightText}
            placeholder={texts.questions.weight.placeholder}
            data-testid="weight-input"
            aria-label={texts.questions.weight.text}
            onChange={(event): void => {
              const next = event.target.value;
              setWeightText(next);
              const parsed = parseWeight(next);
              setAnswers((prev) => ({ ...prev, weightKg: parsed ?? undefined }));
            }}
            style={{
              width: 160,
              maxWidth: "50vw",
              border: 0,
              borderBottom: `3px solid ${parsedWeight !== null ? BRAND : CHOICE_BORDER}`,
              background: "transparent",
              fontFamily: theme.font.family,
              fontSize: 44,
              fontWeight: theme.weight.semibold,
              textAlign: "center",
              color: theme.text.primary,
              outline: "none",
              padding: "4px 0",
            }}
          />
          <span style={{ fontSize: 24, fontWeight: theme.weight.semibold, color: theme.text.secondary }}>
            {texts.questions.weight.unit}
          </span>
        </label>
        {weightText !== "" && parsedWeight === null ? (
          <p style={{ margin: 0, textAlign: "center", fontSize: 15, color: "#c2410c" }}>
            {texts.questions.weight.invalid}
          </p>
        ) : null}
        {parsedWeight !== null ? (
          <div
            style={{
              width: "100%",
              borderRadius: 18,
              background: SOFT_BLUE,
              padding: "16px 16px 14px",
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <p
              style={{
                margin: 0,
                textAlign: "center",
                fontSize: 16,
                fontWeight: theme.weight.semibold,
                color: BRAND_DARK,
              }}
            >
              {fill(texts.estimate.heading, { weight: String(parsedWeight) })}
            </p>
            {items.map((item) => (
              <p
                key={item.period}
                style={{
                  margin: 0,
                  textAlign: "center",
                  fontSize: 18,
                  fontWeight: theme.weight.semibold,
                  color: theme.text.primary,
                }}
              >
                {item.line}
              </p>
            ))}
            <p style={{ margin: "4px 0 0", textAlign: "center", fontSize: 13, color: theme.text.secondary }}>
              {texts.estimate.note}
            </p>
          </div>
        ) : null}
        {nextButton(parsedWeight !== null, (): void => {
          if (parsedWeight === null) return;
          setAnswers((prev) => ({ ...prev, weightKg: parsedWeight }));
          goTo(step + 1);
        })}
      </div>
    );
  } else if (stepKey === "period") {
    body = (
      <QuestionFrame title={texts.questions.period.text} titleStyle={questionTitle}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12, width: "100%" }}>
          {PERIOD_IDS.map((id) => {
            const selected = answers.period === id;
            const loss =
              answers.weightKg !== undefined
                ? estimateItems(answers.weightKg).find((item) => item.period === id)?.line
                : null;
            return (
              <button key={id} type="button" data-testid={`period-${id}`} onClick={(): void => autoAdvance({ period: id })} style={choiceStyle(selected, { single: true })}>
                <span style={{ display: "block" }}>{texts.questions.period.options[id]}</span>
                {loss ? (
                  <span
                    style={{
                      display: "block",
                      marginTop: 4,
                      fontSize: 15,
                      fontWeight: theme.weight.medium,
                      opacity: 0.9,
                    }}
                  >
                    {loss}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </QuestionFrame>
    );
  } else if (stepKey === "areas") {
    const selected = answers.areas ?? [];
    const none = !!answers.areasNone;
    const ready = none || selected.length > 0;
    body = (
      <QuestionFrame title={texts.questions.areas.text} titleStyle={questionTitle}>
        <p style={{ margin: 0, textAlign: "center", fontSize: 15, lineHeight: 1.5, color: theme.text.secondary }}>
          <RichText text={texts.questions.areas.hint} />
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, width: "100%" }}>
          {AREA_IDS.map((id) => {
            const on = selected.includes(id);
            return (
              <button
                key={id}
                type="button"
                data-testid={`area-${id}`}
                onClick={(): void => {
                  const next = toggleExclusiveNone(selected, none, id);
                  setAnswers((prev) => ({ ...prev, areas: next.values, areasNone: next.none }));
                }}
                style={choiceStyle(on)}
              >
                {texts.questions.areas.options[id]}
              </button>
            );
          })}
          <button
            type="button"
            data-testid="area-none"
            onClick={(): void => {
              const next = toggleExclusiveNone(selected, none, "none");
              setAnswers((prev) => ({ ...prev, areas: next.values, areasNone: next.none }));
            }}
            style={choiceStyle(none)}
          >
            {texts.questions.areas.none}
          </button>
        </div>
        {nextButton(ready, (): void => goTo(step + 1))}
      </QuestionFrame>
    );
  } else if (stepKey === "symptoms") {
    const selected = answers.symptoms ?? [];
    const none = !!answers.symptomsNone;
    const ready = none || selected.length > 0;
    body = (
      <QuestionFrame title={texts.questions.symptoms.text} titleStyle={questionTitle}>
        <p style={{ margin: 0, textAlign: "center", fontSize: 15, lineHeight: 1.5, color: theme.text.secondary }}>
          <RichText text={texts.questions.symptoms.hint} />
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, width: "100%" }}>
          {SYMPTOM_IDS.map((id) => {
            const on = selected.includes(id);
            return (
              <button
                key={id}
                type="button"
                data-testid={`symptom-${id}`}
                onClick={(): void => {
                  const next = toggleExclusiveNone(selected, none, id);
                  setAnswers((prev) => ({ ...prev, symptoms: next.values, symptomsNone: next.none }));
                }}
                style={choiceStyle(on, { compact: true })}
              >
                {texts.questions.symptoms.options[id]}
              </button>
            );
          })}
          <button
            type="button"
            data-testid="symptom-none"
            onClick={(): void => {
              const next = toggleExclusiveNone(selected, none, "none");
              setAnswers((prev) => ({ ...prev, symptoms: next.values, symptomsNone: next.none }));
            }}
            style={{ ...choiceStyle(none, { compact: true }), gridColumn: "1 / -1" }}
          >
            {texts.questions.symptoms.none}
          </button>
        </div>
        {nextButton(ready, (): void => goTo(step + 1))}
      </QuestionFrame>
    );
  } else if (stepKey === "preference") {
    body = (
      <QuestionFrame title={texts.questions.preference.text} titleStyle={questionTitle}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12, width: "100%" }}>
          {PREFERENCE_IDS.map((id) => {
            const selected = answers.preference === id;
            return (
              <button
                key={id}
                type="button"
                data-testid={`preference-${id}`}
                onClick={(): void => autoAdvance({ preference: id })}
                style={choiceStyle(selected, { single: true, compact: true })}
              >
                <RichText text={texts.questions.preference.options[id]} />
              </button>
            );
          })}
        </div>
      </QuestionFrame>
    );
  } else if (result) {
    const weightKg = answers.weightKg;
    const period = answers.period;
    body = (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 14,
          padding: "8px 0 12px",
          minHeight: 0,
        }}
      >
        <p style={{ margin: 0, fontSize: 20, fontWeight: theme.weight.semibold, color: theme.text.secondary }}>
          <RichText text={texts.result.basedOn} />
        </p>
        <p
          style={{
            margin: 0,
            fontSize: "clamp(26px, 6.6vw, 34px)",
            lineHeight: 1.4,
            fontWeight: theme.weight.semibold,
            color: BRAND,
            wordBreak: "keep-all",
            letterSpacing: "-0.03em",
          }}
        >
          <RichText text={fill(texts.result.recommend, { name: texts.programs[result.program].name })} />
        </p>
        {weightKg !== undefined && period ? (
          <div
            style={{
              width: "100%",
              borderRadius: 18,
              background: SOFT_BLUE,
              padding: "14px 16px",
              boxSizing: "border-box",
            }}
          >
            <p style={{ margin: 0, fontSize: 18, fontWeight: theme.weight.semibold, color: theme.text.primary, lineHeight: 1.55 }}>
              {resultEstimateLine(weightKg, period)}
            </p>
            <p style={{ margin: "6px 0 0", fontSize: 13, color: theme.text.secondary }}>{texts.estimate.note}</p>
          </div>
        ) : null}
        {result.program === "premium" && result.symptomLabels.length > 0 ? (
          <div style={{ width: "100%", textAlign: "left" }}>
            <p style={{ margin: "0 0 8px", fontSize: 16, fontWeight: theme.weight.semibold, color: BRAND_DARK }}>
              {texts.result.symptomsHeading}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {result.symptomLabels.map((label) => (
                <span
                  key={label}
                  style={{
                    display: "inline-block",
                    padding: "7px 10px",
                    borderRadius: 9999,
                    background: SOFT_BLUE,
                    color: BRAND_DARK,
                    fontSize: 15,
                    fontWeight: theme.weight.semibold,
                  }}
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        ) : null}
        {result.program === "standard" && result.symptomLabels.length > 0 ? (
          <p style={{ margin: 0, width: "100%", fontSize: 15, lineHeight: 1.55, color: BRAND_DARK, textAlign: "left" }}>
            {fill(texts.result.premiumHint, { symptoms: result.symptomLabels.join(", ") })}
          </p>
        ) : null}
        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 10 }}>
          <p style={{ margin: 0, fontSize: 15, color: theme.text.secondary, textAlign: "left" }}>
            <RichText text={texts.result.tapHint} />
          </p>
          {result.cards.map((card) => (
            <ProgramCard key={card.id} card={card} onOpen={(): void => setDetail(card.id)} />
          ))}
        </div>
        {clinicFooter}
        <div
          style={{
            width: "100%",
            maxWidth: 360,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "stretch",
            gap: 10,
            marginTop: 6,
          }}
        >
          <button type="button" data-testid="result-back" style={secondaryStyle} onClick={onResultBack}>
            {texts.nav.back}
          </button>
          <button
            type="button"
            data-testid="restart-button"
            style={{ ...primaryStyle, flex: "1 1 160px", width: "auto", maxWidth: "none", fontSize: 20 }}
            onClick={onRestart}
          >
            {texts.nav.restart}
          </button>
        </div>
      </div>
    );
  }

  const showProgress = inQuestion && !detail;
  const progressPct = showProgress ? ((step + 1) / TOTAL) * 100 : 0;

  return (
    <div lang="ko" style={appStyle}>
      <header style={{ flex: "0 0 auto", minHeight: 52, display: "flex", flexDirection: "column", gap: 10, marginBottom: 8 }}>
        <div
          style={{
            textAlign: "center",
            fontSize: 14,
            fontWeight: theme.weight.semibold,
            letterSpacing: "0.04em",
            color: BRAND,
          }}
        >
          {texts.brand.clinic}
        </div>
        <div
          aria-hidden={showProgress ? "false" : "true"}
          style={{
            height: showProgress ? 8 : 0,
            background: SOFT_BLUE,
            borderRadius: 9999,
            overflow: "hidden",
            opacity: showProgress ? 1 : 0,
            visibility: showProgress ? "visible" : "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${progressPct}%`,
              background: `linear-gradient(90deg, #5b9bff, ${BRAND})`,
              borderRadius: 9999,
            }}
          />
        </div>
      </header>
      <main style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>{body}</main>
      {inQuestion && !detail ? (
        <footer
          style={{
            flex: "0 0 auto",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            minHeight: 56,
            paddingTop: 8,
            gap: 8,
          }}
        >
          <button type="button" style={backStyle} onClick={onBack}>
            {texts.nav.back}
          </button>
          <div
            style={{
              fontSize: 15,
              color: theme.text.secondary,
              fontWeight: theme.weight.medium,
              textAlign: "center",
              flex: "1 1 auto",
            }}
          >
            {fill(texts.nav.progress, { current: step + 1, total: TOTAL })}
          </div>
          <span style={{ minWidth: 72, flex: "0 1 auto" }} />
        </footer>
      ) : null}
    </div>
  );
}

function QuestionFrame(props: { title: string; titleStyle: CSSProperties; children: ReactNode }): ReactNode {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 22,
        padding: "8px 0 12px",
        minHeight: 0,
      }}
    >
      <h2 style={props.titleStyle}>
        <RichText text={props.title} />
      </h2>
      {props.children}
    </div>
  );
}

function renderDetail(
  detail: CardKind,
  result: Evaluation,
  answers: Answers,
  onBack: () => void,
  clinicFooter: ReactNode,
  backStyle: CSSProperties,
): ReactNode {
  const period = answers.period;
  const isLine = detail === "lineYakchim";
  const title = isLine ? texts.lineYakchim.name : texts.programs[detail].name;
  const picked = new Set(answers.areas ?? []);

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        gap: 16,
        padding: "8px 0 12px",
        minHeight: 0,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <button type="button" data-testid="detail-back" style={backStyle} onClick={onBack}>
          {texts.nav.back}
        </button>
      </div>
      <h2
        style={{
          margin: 0,
          fontSize: "clamp(26px, 6.4vw, 34px)",
          lineHeight: 1.35,
          fontWeight: theme.weight.semibold,
          letterSpacing: "-0.03em",
          color: theme.text.primary,
        }}
      >
        {title}
      </h2>
      {isLine ? (
        <>
          <p style={{ margin: 0, fontSize: 18, fontWeight: theme.weight.semibold, color: BRAND_DARK }}>
            {texts.lineYakchim.product}
            <span style={{ display: "block", marginTop: 4, fontSize: 16, fontWeight: theme.weight.medium, color: theme.text.secondary }}>
              {texts.lineYakchim.subtitle}
            </span>
          </p>
          <p style={{ margin: 0, fontSize: 17, lineHeight: 1.65, color: theme.text.primary }}>
            {texts.lineYakchim.explain}
          </p>
          {result.areaLabels.length > 0 ? (
            <p style={{ margin: 0, fontSize: 16, fontWeight: theme.weight.semibold, color: BRAND_DARK }}>
              {texts.lineYakchim.pickedHeading}: {result.areaLabels.join(", ")}
            </p>
          ) : null}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {texts.lineYakchim.features.map((feature) => (
              <span
                key={feature}
                style={{
                  display: "inline-block",
                  padding: "7px 10px",
                  borderRadius: 9999,
                  background: SOFT_BLUE,
                  color: BRAND_DARK,
                  fontSize: 14,
                  fontWeight: theme.weight.semibold,
                }}
              >
                {feature}
              </span>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {(Object.keys(texts.lineYakchim.areas) as AreaId[]).map((id) => {
              const area = texts.lineYakchim.areas[id];
              const highlight = picked.has(id);
              return (
                <div
                  key={id}
                  style={{
                    borderRadius: 16,
                    border: `2px solid ${highlight ? BRAND : theme.border.default}`,
                    background: highlight ? SOFT_BLUE : theme.bg.elevated,
                    padding: "14px 16px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <strong style={{ fontSize: 18, color: highlight ? BRAND_DARK : theme.text.primary }}>{area.name}</strong>
                    {highlight ? (
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: theme.weight.semibold,
                          padding: "5px 8px",
                          borderRadius: 9999,
                          background: BRAND,
                          color: theme.text.onColor,
                        }}
                      >
                        {texts.badges.picked}
                      </span>
                    ) : null}
                  </div>
                  <p style={{ margin: 0, fontSize: 16, lineHeight: 1.55, color: theme.text.primary }}>{area.once}</p>
                  <p style={{ margin: "4px 0 0", fontSize: 16, lineHeight: 1.55, color: theme.text.primary }}>{area.pack}</p>
                </div>
              );
            })}
          </div>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: theme.text.secondary }}>
            {texts.lineYakchim.disclaimer}
          </p>
        </>
      ) : (
        <>
          <p style={{ margin: 0, fontSize: 17, lineHeight: 1.65, color: theme.text.primary }}>
            {texts.programs[detail].detailBody}
          </p>
          {texts.programs[detail].composition ? (
            <div
              style={{
                borderRadius: 16,
                background: SOFT_BLUE,
                padding: "14px 16px",
              }}
            >
              <p style={{ margin: 0, fontSize: 13, fontWeight: theme.weight.semibold, color: BRAND_DARK }}>
                {texts.details.compositionHeading}
              </p>
              <p style={{ margin: "6px 0 0", fontSize: 16, lineHeight: 1.55, fontWeight: theme.weight.semibold, color: theme.text.primary }}>
                {texts.programs[detail].composition}
              </p>
            </div>
          ) : null}
          {detail === "premium" && result.symptomLabels.length > 0 ? (
            <div>
              <p style={{ margin: "0 0 8px", fontSize: 16, fontWeight: theme.weight.semibold, color: BRAND_DARK }}>
                {texts.result.symptomsHeading}
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {result.symptomLabels.map((label) => (
                  <span
                    key={label}
                    style={{
                      display: "inline-block",
                      padding: "7px 10px",
                      borderRadius: 9999,
                      background: SOFT_BLUE,
                      color: BRAND_DARK,
                      fontSize: 15,
                      fontWeight: theme.weight.semibold,
                    }}
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <p style={{ margin: 0, fontSize: 16, fontWeight: theme.weight.semibold, color: theme.text.primary }}>
              {texts.details.pricesHeading}
              {texts.programs[detail].priceKind ? ` · ${texts.programs[detail].priceKind}` : ""}
            </p>
            {PERIOD_IDS.map((id: PeriodId) => {
              const price = texts.programs[detail].prices[id];
              const highlight = period === id;
              const discount = price.discount
                ? fill(texts.details.discountOff, { discount: price.discount })
                : null;
              return (
                <div
                  key={id}
                  style={{
                    borderRadius: 16,
                    border: `2px solid ${highlight ? BRAND : theme.border.default}`,
                    background: highlight ? SOFT_BLUE : theme.bg.elevated,
                    padding: "14px 16px",
                    display: "flex",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    gap: 10,
                  }}
                >
                  <span style={{ fontSize: 17, fontWeight: theme.weight.semibold, color: highlight ? BRAND_DARK : theme.text.primary }}>
                    {price.label}
                  </span>
                  <span style={{ textAlign: "right" }}>
                    <span style={{ fontSize: 18, fontWeight: theme.weight.semibold, color: theme.text.primary }}>
                      {texts.programs[detail].priceKind && price.amount !== "가격 준비중"
                        ? `${texts.programs[detail].priceKind} ${price.amount}`
                        : price.amount}
                    </span>
                    {discount ? (
                      <span style={{ display: "block", marginTop: 2, fontSize: 14, fontWeight: theme.weight.semibold, color: BRAND_DARK }}>
                        {discount}
                      </span>
                    ) : null}
                  </span>
                </div>
              );
            })}
            {PERIOD_IDS.some((id) => texts.programs[detail].prices[id].amount === "가격 준비중") ? (
              <p style={{ margin: 0, fontSize: 14, color: theme.text.secondary }}>{texts.details.comingSoon}</p>
            ) : null}
          </div>
        </>
      )}
      {clinicFooter}
    </div>
  );
}
