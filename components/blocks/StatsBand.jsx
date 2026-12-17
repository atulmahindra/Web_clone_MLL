"use client";

import { useEffect, useState } from "react";
import SectionHeading from "./SectionHeading";
import useInView, { prefersReducedMotion } from "./useInView";

const COUNT_MS = 2000;
const DELAY_MS = 500;

// "₹6999 Crores" → { pre: "₹", num: 6999, decimals: 0, commas: false, post: " Crores" }
function parseFigure(value) {
  const m = /^(\D*?)(\d[\d,]*(?:\.\d+)?)([\s\S]*)$/.exec(String(value || ""));
  if (!m) return null;
  const digits = m[2];
  return { pre: m[1], num: Number(digits.replace(/,/g, "")), decimals: (digits.split(".")[1] || "").length, commas: digits.includes(","), post: m[3] };
}
function formatFigure(f, n) {
  let s = n.toFixed(f.decimals);
  if (f.commas) s = Number(s).toLocaleString("en-IN", { minimumFractionDigits: f.decimals, maximumFractionDigits: f.decimals });
  return f.pre + s + f.post;
}

// A figure that counts up from 0 once `start` turns true (as the live wgl-counter does).
function CountUp({ value, start }) {
  const fig = parseFigure(value);
  const [text, setText] = useState(value);
  useEffect(() => {
    if (!fig || prefersReducedMotion()) return;
    if (!start) {
      setText(formatFigure(fig, 0));
      return;
    }
    let raf = 0;
    let t0 = 0;
    const timer = setTimeout(() => {
      const step = (t) => {
        if (!t0) t0 = t;
        const p = Math.min(1, (t - t0) / COUNT_MS);
        const eased = 1 - Math.pow(1 - p, 3);
        setText(p >= 1 ? value : formatFigure(fig, fig.num * eased));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, DELAY_MS);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start, value]);
  return text;
}

const rem = (px) => `${px / 16}rem`;

// Band of big red figures ("20+ million" / "sq. ft. of Warehousing Space").
// layout {offset, cols[]} (percent of the 1200px row) reproduces each live page's column positions.
export default function StatsBand({ block }) {
  const { items = [], background, accent, heading, layout, align = "left", valueSize = 30, labelLineHeight = 19.6, labelGap = 5, padTop = 40, padBottom = 55 } = block;
  const [ref, inView] = useInView();
  const cols = layout?.cols || [];
  return (
    <section
      ref={ref}
      className={`stats ${align === "center" ? "center" : ""} ${cols.length ? "laid-out" : ""}`}
      style={{
        backgroundImage: background ? `url("${background}")` : undefined,
        "--pad-top": rem(padTop),
        "--pad-bottom": rem(padBottom),
        "--value": rem(valueSize),
        "--label-lh": rem(labelLineHeight),
        "--label-gap": rem(labelGap),
        "--offset": `${layout?.offset || 0}%`,
        "--value-color": block.valueColor || undefined,
      }}
      aria-label={[accent, heading].filter(Boolean).join(" ") || "Key figures"}
    >
      <div className="blk-wrap wide">
        {accent || heading ? (
          <div className="stats-head">
            <SectionHeading accent={accent} heading={heading} accentLast={block.accentLast} accentColor={block.accentColor} size={block.size} lined={!!block.lined} />
          </div>
        ) : null}
        <ul className="stats-list">
          {items.map((it, i) => (
            <li key={i} className={`fx fx-up ${inView ? "fx-in" : ""}`} style={{ "--w": cols[i] ? `${cols[i]}%` : undefined, "--fx-delay": `${DELAY_MS}ms` }}>
              <span className="value">
                <CountUp value={it.value} start={inView} />
              </span>
              {it.label ? <span className="label">{it.label}</span> : null}
            </li>
          ))}
        </ul>
      </div>

      <style jsx>{`
        .stats {
          background-color: #ececec;
          background-size: cover;
          background-position: center;
          padding: var(--pad-top) 0 var(--pad-bottom);
          overflow: hidden;
        }
        .stats-head {
          margin-bottom: 1.5rem;
          padding: 0 0.9375rem;
        }
        .stats-list {
          display: flex;
          margin: 0;
          padding: 0 0 0 var(--offset);
          list-style: none;
        }
        .stats-list li {
          display: flex;
          flex-direction: column;
          flex: 1 1 0;
          min-width: 0;
          padding: 0 0.9375rem;
          box-sizing: border-box;
        }
        .laid-out .stats-list li {
          flex: 0 0 var(--w, 25%);
        }
        .center .stats-list li {
          align-items: center;
          text-align: center;
        }
        .value {
          font-size: var(--value);
          font-weight: 600;
          line-height: 1;
          color: var(--value-color, #e8002f);
          white-space: nowrap;
        }
        .label {
          margin-top: var(--label-gap);
          font-size: 0.875rem;
          font-weight: 500;
          line-height: var(--label-lh);
          color: #202020;
        }
        @media (max-width: 1024px) {
          .stats-list li {
            align-items: center;
            text-align: center;
          }
        }
        @media (max-width: 767px) {
          .stats {
            padding: 1.75rem 0 2rem;
          }
          .stats-list {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 1.5rem 0;
            padding-left: 0;
          }
          .value {
            font-size: min(var(--value), 1.5rem);
            white-space: normal;
          }
        }
      `}</style>
    </section>
  );
}
