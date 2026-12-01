import type { ReactNode } from "react";
import type { ResultCard } from "../evaluate";
import { texts } from "../texts";
import { BRAND, BRAND_DARK, theme } from "../theme";

export function ProgramCard(props: { card: ResultCard; onOpen: () => void }): ReactNode {
  const { card, onOpen } = props;
  const recommended = card.variant === "recommended";
  const background = recommended ? BRAND : "#e8f1ff";
  const border = `2px solid ${BRAND}`;
  const nameColor = recommended ? theme.text.onColor : BRAND_DARK;
  const explainColor = recommended ? "rgba(255,255,255,0.92)" : theme.text.primary;
  const textColor = recommended ? theme.text.onColor : theme.text.primary;

  return (
    <button
      type="button"
      data-testid={`card-${card.id}`}
      onClick={onOpen}
      style={{
        width: "100%",
        textAlign: "left",
        borderRadius: 16,
        border,
        background,
        color: textColor,
        padding: "14px 16px",
        boxSizing: "border-box",
        boxShadow: recommended ? "0 8px 28px rgba(30, 111, 255, 0.12)" : "none",
        fontFamily: theme.font.family,
        cursor: "pointer",
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginBottom: 4 }}>
        <strong
          style={{
            fontSize: 20,
            fontWeight: theme.weight.semibold,
            letterSpacing: "-0.02em",
            color: nameColor,
            wordBreak: "keep-all",
          }}
        >
          {card.name}
        </strong>
        <span
          style={{
            display: "inline-block",
            fontSize: 13,
            fontWeight: theme.weight.semibold,
            lineHeight: 1,
            padding: "6px 9px",
            borderRadius: 9999,
            background: recommended ? "#fff" : BRAND,
            color: recommended ? BRAND : theme.text.onColor,
            letterSpacing: "-0.02em",
          }}
        >
          {card.badge}
        </span>
        <span style={{ marginLeft: "auto", fontSize: 15, fontWeight: theme.weight.medium, color: explainColor }}>
          {texts.card.detailHint}
        </span>
      </div>
      <p style={{ margin: 0, fontSize: 16, lineHeight: 1.55, wordBreak: "keep-all", color: explainColor }}>{card.explain}</p>
    </button>
  );
}
