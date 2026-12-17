// The site's two-tone heading: a red lead-in ("Our") followed by dark text ("Services").
// lined: thin grey rules on both sides. stacked: the dark part on its own line.
export default function SectionHeading({ accent, heading, align = "center", lined = false, stacked = false, as: Tag = "h2", size = "md" }) {
  if (!accent && !heading) return null;
  return (
    <Tag className={`sh ${align === "left" ? "left" : "center"} ${lined ? "lined" : ""} ${size}`}>
      <span className="sh-text">
        {accent ? <span className="accent">{accent}</span> : null}
        {accent && heading ? (stacked ? <br /> : " ") : null}
        {heading}
      </span>

      <style jsx>{`
        .sh {
          margin: 0;
          font-family: "Georama", Arial, Helvetica, sans-serif;
          font-stretch: semi-expanded;
          font-size: 1.25rem;
          font-weight: 600;
          line-height: 1.33;
          color: #202020;
          text-align: center;
        }
        .sh.sm {
          font-size: 1.125rem;
        }
        .sh.lg {
          font-size: 1.75rem;
          line-height: 1.2;
        }
        .sh.left {
          text-align: left;
        }
        .accent {
          color: #e8002f;
        }
        .sh.lined {
          display: flex;
          align-items: center;
          gap: 0.6rem;
        }
        .sh.lined::before,
        .sh.lined::after {
          content: "";
          flex: 1;
          min-width: 1.5rem;
          border-top: 1px solid #c9c9c9;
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
