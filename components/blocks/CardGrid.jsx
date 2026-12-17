"use client";

import { useMemo, useState } from "react";
import { linkProps } from "./RichText";
import SectionHeading from "./SectionHeading";

// A grid of photo cards. With tags on the cards it shows filter tabs ("All", "Customers", …),
// and long lists load a page at a time.
export default function CardGrid({ block }) {
  const { accent, heading, items = [], columns = 3, pageSize = 12, linkLabel = "Read More", allLabel = "All" } = block;
  const cols = Math.min(4, Math.max(1, Number(columns) || 3));
  const filters = useMemo(() => {
    const seen = [];
    items.forEach((it) => (it.tags || []).forEach((t) => t && !seen.includes(t) && seen.push(t)));
    return seen;
  }, [items]);
  const [filter, setFilter] = useState("");
  const [shown, setShown] = useState(Number(pageSize) || 12);

  const list = filter ? items.filter((it) => (it.tags || []).includes(filter)) : items;
  const visible = list.slice(0, shown);

  function pick(f) {
    setFilter(f);
    setShown(Number(pageSize) || 12);
  }

  return (
    <section className="card-grid">
      <div className="blk-wrap">
        {accent || heading ? (
          <div className="head">
            <SectionHeading accent={accent} heading={heading} lined={!!block.lined} />
          </div>
        ) : null}
        {filters.length > 1 ? (
          <div className="filters" role="group" aria-label="Filter">
            {["", ...filters].map((f) => (
              <button key={f || "all"} type="button" className={`filter ${filter === f ? "on" : ""}`} aria-pressed={filter === f} onClick={() => pick(f)}>
                {f || allLabel}
              </button>
            ))}
          </div>
        ) : null}
        <ul className="grid" style={{ "--cols": cols }}>
          {visible.map((it, i) => {
            const label = it.linkLabel || linkLabel;
            return (
              <li key={`${filter}-${i}`} className="cg-card">
                {it.image ? (
                  it.href ? (
                    <a className="thumb" href={it.href} {...linkProps(it.href)} tabIndex={-1} aria-hidden="true">
                      <img src={it.image} alt="" loading="lazy" />
                    </a>
                  ) : (
                    <span className="thumb">
                      <img src={it.image} alt="" loading="lazy" />
                    </span>
                  )
                ) : null}
                <div className="cg-body">
                  {it.date ? <p className="date">{it.date}</p> : null}
                  {it.title ? <h3 className="title">{it.title}</h3> : null}
                  {it.text ? <p className="text">{it.text}</p> : null}
                  {it.href && label ? (
                    <a className="more" href={it.href} {...linkProps(it.href)} aria-label={it.title ? `${label}: ${it.title}` : undefined}>
                      {label}
                    </a>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
        {list.length > shown ? (
          <p className="load">
            <button type="button" className="load-btn" onClick={() => setShown((n) => n + (Number(pageSize) || 12))}>
              Load more ({list.length - shown})
            </button>
          </p>
        ) : null}
      </div>

      <style jsx>{`
        .card-grid {
          padding: 1.875rem 0 2.5rem;
        }
        .head {
          margin-bottom: 1.5rem;
        }
        .filters {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 0.5rem;
          margin-bottom: 1.75rem;
        }
        .filter {
          padding: 0.5rem 1.25rem;
          border: 1px solid #d5d5d5;
          background: #fff;
          font: inherit;
          font-size: 0.875rem;
          font-weight: 500;
          color: #231f20;
          cursor: pointer;
          transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;
        }
        .filter:hover {
          border-color: #e8002f;
          color: #e8002f;
        }
        .filter.on {
          border-color: #e8002f;
          background: #e8002f;
          color: #fff;
        }
        .grid {
          display: grid;
          grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
          gap: 2rem 1.9rem;
          margin: 0;
          padding: 0;
          list-style: none;
        }
        .cg-card {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }
        .thumb {
          display: block;
          overflow: hidden;
        }
        .thumb img {
          display: block;
          width: 100%;
          height: auto;
          transition: transform 0.4s ease;
        }
        .cg-card:hover .thumb img {
          transform: scale(1.04);
        }
        .cg-body {
          display: flex;
          flex-direction: column;
          flex: 1;
          padding: 0.75rem 0.25rem 0;
        }
        .date {
          margin: 0 0 0.25rem;
          font-size: 0.75rem;
          color: #888;
        }
        .title {
          margin: 0;
          font-size: 0.9375rem;
          font-weight: 500;
          line-height: 1.45;
          color: #231f20;
        }
        .text {
          margin: 0.5rem 0 0;
          font-size: 0.8125rem;
          line-height: 1.55;
          color: #464646;
          text-align: justify;
        }
        .more {
          align-self: flex-start;
          margin-top: auto;
          padding-top: 0.75rem;
          font-size: 0.875rem;
          font-weight: 500;
          color: #e8002f;
          text-decoration: none;
        }
        .more:hover {
          text-decoration: underline;
        }
        .load {
          margin: 2rem 0 0;
          text-align: center;
        }
        .load-btn {
          padding: 0.65rem 1.75rem;
          border: 1px solid #e8002f;
          background: #fff;
          font: inherit;
          font-size: 0.875rem;
          font-weight: 600;
          color: #e8002f;
          cursor: pointer;
        }
        .load-btn:hover {
          background: #e8002f;
          color: #fff;
        }
        .filter:focus-visible,
        .load-btn:focus-visible,
        .more:focus-visible {
          outline: 2px solid #e8002f;
          outline-offset: 2px;
        }
        @media (max-width: 1000px) {
          .grid {
            grid-template-columns: repeat(min(var(--cols), 2), minmax(0, 1fr));
          }
        }
        @media (max-width: 600px) {
          .grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </section>
  );
}
