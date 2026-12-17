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
          <SectionHeading accent={accent} heading={heading} lined={block.lined !== false} />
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
                    <span>{it.q}</span>
                    <span className="sign" aria-hidden="true" />
                  </button>
                </h3>
                <div className="a" id={`${uid}-a${i}`} role="region" aria-labelledby={`${uid}-q${i}`} hidden={!isOpen}>
                  <RichText text={it.a} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style jsx>{`
        .faq {
          padding: 0.75rem 0 2.5rem;
        }
        .head {
          margin-bottom: 1.5rem;
        }
        .item {
          border-bottom: 1px solid #ddd;
        }
        .item:first-child {
          border-top: 1px solid #ddd;
        }
        .q-wrap {
          margin: 0;
        }
        .q {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          width: 100%;
          padding: 0.95rem 0.25rem;
          border: 0;
          background: none;
          font: inherit;
          font-size: 0.9375rem;
          font-weight: 600;
          line-height: 1.4;
          color: #231f20;
          text-align: left;
          cursor: pointer;
        }
        .q:hover,
        .item.open .q {
          color: #e8002f;
        }
        .q:focus-visible {
          outline: 2px solid #e8002f;
          outline-offset: 2px;
        }
        .sign {
          position: relative;
          flex: 0 0 auto;
          width: 0.8rem;
          height: 0.8rem;
        }
        .sign::before,
        .sign::after {
          content: "";
          position: absolute;
          left: 0;
          top: 50%;
          width: 100%;
          border-top: 2px solid currentColor;
          transform: translateY(-50%);
          transition: transform 0.2s ease;
        }
        .sign::after {
          transform: translateY(-50%) rotate(90deg);
        }
        .item.open .sign::after {
          transform: translateY(-50%) rotate(0deg);
        }
        .a {
          padding: 0 0.25rem 1.1rem;
          font-size: 0.8125rem;
          line-height: 1.6;
          color: #464646;
        }
      `}</style>
    </section>
  );
}
