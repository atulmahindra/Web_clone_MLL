import { Fragment } from "react";

// Plain-text formatting used by the page blocks, so text stays easy to edit in the admin:
//   blank line        new paragraph
//   "- " at line start  bullet list
//   "### " at start   small heading
//   **words**         bold
//   [label](https://…) link
const TOKEN = /(\*\*[^*]+?\*\*|\[[^\]]+\]\([^)\s]+\))/g;

export function isExternal(href = "") {
  return /^https?:\/\//i.test(href);
}

export function linkProps(href = "") {
  return isExternal(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

export function renderInline(text = "") {
  return String(text)
    .split(TOKEN)
    .map((part, i) => {
      if (!part) return null;
      if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
      const m = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
      if (m) {
        return (
          <a key={i} href={m[2]} {...linkProps(m[2])}>
            {m[1]}
          </a>
        );
      }
      return <Fragment key={i}>{part}</Fragment>;
    });
}

export default function RichText({ text = "", bullets = "disc", className = "" }) {
  const parts = String(text || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (!parts.length) return null;

  return (
    <div className={`rt ${bullets === "check" ? "check" : ""} ${className}`}>
      {parts.map((block, i) => {
        const lines = block.split("\n");
        if (lines.every((l) => /^- /.test(l))) {
          return (
            <ul key={i}>
              {lines.map((l, j) => (
                <li key={j}>{renderInline(l.slice(2))}</li>
              ))}
            </ul>
          );
        }
        if (block.startsWith("### ")) return <h3 key={i}>{renderInline(block.slice(4))}</h3>;
        return (
          <p key={i}>
            {lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 ? <br /> : null}
                {renderInline(l)}
              </Fragment>
            ))}
          </p>
        );
      })}

      <style jsx>{`
        .rt p {
          margin: 0 0 1em;
        }
        .rt > :last-child {
          margin-bottom: 0;
        }
        .rt ul {
          margin: 0 0 1em;
          padding-left: 1.1em;
        }
        .rt li {
          margin: 0 0 0.45em;
        }
        .rt h3 {
          margin: 1.25em 0 0.5em;
          font-size: 1.08em;
          font-weight: 600;
          color: #202020;
        }
        .rt h3:first-child {
          margin-top: 0;
        }
        .rt :global(strong) {
          font-weight: 600;
          color: #202020;
        }
        .rt :global(a) {
          color: #e8002f;
          text-decoration: none;
        }
        .rt :global(a:hover) {
          text-decoration: underline;
        }
        /* Check-circle bullets, as in the "Why choose …" cards: the live site's tick image,
           spacing as measured there (3.2px above/below each item, 8px between, none after the last). */
        .rt.check ul {
          list-style: none;
          padding-left: 0;
        }
        .rt.check li {
          position: relative;
          padding: 0.2rem 0 0.2rem 1.4625rem;
          margin-bottom: 0.5rem;
        }
        .rt.check li:last-child {
          margin-bottom: 0;
          padding-bottom: 0;
        }
        .rt.check li::before {
          content: "";
          position: absolute;
          left: 0;
          top: 0.3875rem;
          /* a 17.6px tick inside 2.4px of padding, as on live */
          width: 1.4rem;
          height: 1.4rem;
          background: url("https://mahindralogistics.com/wp-content/uploads/2023/03/tick.png") center / 1.1rem 1.1rem no-repeat;
        }
      `}</style>
    </div>
  );
}
