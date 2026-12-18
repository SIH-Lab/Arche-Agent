import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          backgroundColor: "#0c0c0e",
          backgroundImage:
            "linear-gradient(138deg, #0b0b0d 0%, #241916 32%, #131a1f 62%, #0a0a0c 100%)",
          color: "#ffffff",
          border: "1px solid rgba(255,255,255,0.16)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <svg width="40" height="30" viewBox="0 0 836 632" fill="none">
            <path
              d="M 345 6 Q 345 0 352 0 L 484 0 Q 491 0 491 6 C 544 174.9, 613.6 426.1, 836 420 L 836 617 C 624.7 613.9, 467.6 418.4, 418 228 C 368.4 418.4, 211.3 613.9, 0 617 L 0 420 C 222.4 426.1, 292 174.9, 345 6 Z"
              fill="#FFFFFF"
            />
            <path
              d="M 418 410 Q 431.5 503.3 524 519 Q 431.5 534.7 418 628 Q 404.5 534.7 312 519 Q 404.5 503.3 418 410 Z"
              fill="#FFFFFF"
            />
          </svg>
          <span style={{ fontSize: 30, fontWeight: 500, letterSpacing: "-0.03em" }}>Arche</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 920 }}>
          <span
            style={{
              fontSize: 16,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#9fd0de",
            }}
          >
            FOUNDER INTELLIGENCE &amp; B2B LEAD QUALIFICATION
          </span>
          <h1 style={{ fontSize: 64, lineHeight: 1.08, fontWeight: 400, margin: 0 }}>
            Build with clarity. Make every startup decision count.
          </h1>
          <p style={{ fontSize: 24, lineHeight: 1.4, color: "rgba(255,255,255,0.72)", margin: 0 }}>
            Source-grounded company research, deterministic Python scoring, and mandatory founder approval.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.15)",
            paddingTop: 20,
            fontSize: 16,
            color: "rgba(255,255,255,0.55)",
          }}
        >
          <span>LOCAL + OPEN-ACCESS INFERENCE</span>
          <span>HUMAN-IN-THE-LOOP WORKFLOW</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
