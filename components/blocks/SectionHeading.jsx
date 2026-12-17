// The site's two-tone heading: a red lead-in ("Our") followed by dark text ("Services").
// Only an accent: the whole heading is red. accentLast: dark text first, then the red part
// ("Leadership Team at Mahindra Logistics").
// lined: thin grey rules on both sides. stacked: the second part on its own line.
// size: "md" 20px (default, as live), "sm" 18px, "xs" 16px (some page intros), "xxs" 14px
// (small sub-headings), "lg" 28px.
// accentColor: the accent's colour when it isn't the red (green on the sustainability pages,
// blue on the mobility pages).
export default function SectionHeading({
  accent,
  heading,
  accentLast = false,
  accentColor,
  align = "center",
  lined = false,
  stacked = false,
  as: Tag = "h2",
  size = "md",
}) {
  if (!accent && !heading) return null;
  const gap = accent && heading ? (stacked ? <br /> : " ") : null;
  // The red span is written inline (not in a variable) so styled-jsx scopes its class.
  return (
    <Tag
      className={`sh ${align === "left" ? "left" : "center"} ${lined ? "lined" : ""} ${size || "md"}`}
      style={accentColor ? { "--accent": accentColor } : undefined}
    >
      <span className="sh-text">
        {accentLast ? heading : accent ? <span className="accent">{accent}</span> : null}
        {gap}
        {accentLast ? accent ? <span className="accent">{accent}</span> : null : heading}
      </span>

      <style jsx>{`
        .sh {
          margin: 0;
          font-family: "Georama", Arial, Helvetica, sans-serif;
          font-size: 1.25rem;
          font-weight: 700;
          line-height: 1.3333;
          color: #202020;
          text-align: center;
        }
        .sh.sm {
          font-size: 1.125rem;
        }
        .sh.xs {
          font-size: 1rem;
          line-height: 1.8;
        }
        .sh.xxs {
          font-size: 0.875rem;
          line-height: 1.3;
        }
        .sh.lg {
          font-size: 1.75rem;
          line-height: 1.2;
        }
        .sh.left {
          text-align: left;
        }
        .accent {
          color: var(--accent, #e8002f);
        }
        .sh.lined {
          display: flex;
          align-items: center;
          gap: 0.625rem;
        }
        .sh.lined::before,
        .sh.lined::after {
          content: "";
          flex: 1;
          min-width: 1.5rem;
          height: 1px;
          background: #ccc;
        }
        .sh.lined.left::before {
          display: none;
        }
        .sh-text {
          max-width: 100%;
        }
        @media (max-width: 767px) {
          .sh {
            font-size: 1.125rem;
          }
          .sh.lg {
            font-size: 1.375rem;
          }
        }
      `}</style>
    </Tag>
  );
}
