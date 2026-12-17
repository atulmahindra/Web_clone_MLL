"use client";

import { useId, useState } from "react";
import RichText from "./RichText";
import SectionHeading from "./SectionHeading";

// Questions that open one at a time.
export default function FaqBlock({ block }) {
  const { accent, heading = "FAQs", items = [] } = block;
  const uid = useId();
  const [open, setOpen] = useState(0);
  if (!items.length) return null;
  return (
    <section className="faq">
      <div className="blk-wrap">
        <div className="head">
          <SectionHeading accent={accent} heading={heading} accentLast={block.accentLast} accentColor={block.accentColor} size={block.size} lined={block.lined !== false} />
        </div>
        <div className="list">
          {items.map((it, i) => {
            const isOpen = open === i;
            return (
              <div key={i} className={`item ${isOpen ? "open" : ""}`}>
                <h3 className="q-wrap">
                  <button
                    type="button"
                    className="q"
                    id={`${uid}-q${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`${uid}-a${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                  >
                    <span className="sign" aria-hidden="true" />
                    <span>{it.q}</span>
                  </button>
                </h3>
                {/* Slides open and shut (live: jQuery slideDown/Up, about 0.4s); hidden from screen readers
                    and the tab order while shut. */}
                <div className="a-wrap" id={`${uid}-a${i}`} role="region" aria-labelledby={`${uid}-q${i}`}>
                  <div className="a-clip">
                    <div className="a">
                      <RichText text={it.a} />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style jsx>{`
        /* Measured on the live pharmaceutical and b2b-express pages. */
        .faq {
          padding: 1.3125rem 0 1.25rem;
        }
        .head {
          margin-bottom: 1.625rem;
        }
        .list {
          margin-left: 5rem;
        }
        .item {
          border: 1px solid #d5d8dc;
        }
        .item + .item {
          border-top: 0;
        }
        .q-wrap {
          margin: 0;
        }
        .q {
          display: flex;
          align-items: center;
          width: 100%;
          padding: 0.9375rem 1.25rem;
          border: 0;
          background: none;
          font: inherit;
          font-size: 0.8125rem;
          font-weight: 700;
          line-height: 1;
          color: #e8002f;
          text-align: left;
          cursor: pointer;
          transition: all 0.4s;
        }
        .q:focus-visible {
          outline: 2px solid #e8002f;
          outline-offset: -2px;
        }
        /* Plus / minus with round ends, swapped instantly as on live. */
        .sign {
          position: relative;
          flex: 0 0 1.21875rem;
          height: 0.6875rem;
        }
        .sign::before,
        .sign::after {
          content: "";
          position: absolute;
          left: 0;
          top: 50%;
          width: 0.6875rem;
          height: 0.1875rem;
          margin-top: -0.09375rem;
          border-radius: 0.1rem;
          background: currentColor;
        }
        .sign::after {
          transform: rotate(90deg);
        }
        .item.open .sign::after {
          display: none;
        }
        .a-wrap {
          display: grid;
          grid-template-rows: 0fr;
          visibility: hidden;
          transition: grid-template-rows 0.4s cubic-bezier(0.445, 0.05, 0.55, 0.95), visibility 0s 0.4s;
        }
        .item.open .a-wrap {
          grid-template-rows: 1fr;
          visibility: visible;
          transition: grid-template-rows 0.4s cubic-bezier(0.445, 0.05, 0.55, 0.95), visibility 0s;
        }
        .a-clip {
          min-height: 0;
          overflow: hidden;
        }
        .a {
          padding: 0.9375rem 1.25rem;
          border-top: 1px solid #d5d8dc;
          font-size: 0.8125rem;
          line-height: 1.5;
          color: #464646;
        }
        .faq .a :global(p) {
          text-align: justify;
        }
        @media (max-width: 767px) {
          .list {
            margin-left: 0;
          }
          .q {
            padding: 0.75rem 0.9375rem;
            line-height: 1.3;
          }
          .a {
            padding: 0.4375rem 0.9375rem;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .a-wrap,
          .item.open .a-wrap {
            transition: none;
          }
        }
      `}</style>
    </section>
  );
}
