"use client";

import { useEffect, useRef, useState } from "react";
import { linkProps } from "./RichText";
import SectionHeading from "./SectionHeading";

// A sliding row of photo cards (three at a time on desktop) with dots, e.g. "Stories of Igniting Success".
export default function CardSlider({ block }) {
  const { accent, heading, items = [], background, linkLabel = "Read More", lined } = block;
  const trackRef = useRef(null);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);

  function measure() {
    const t = trackRef.current;
    if (!t) return;
    const n = Math.max(1, Math.ceil((t.scrollWidth - 4) / t.clientWidth));
    setPages(n);
    setPage(Math.min(n - 1, Math.round(t.scrollLeft / Math.max(1, t.clientWidth))));
  }
  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [items.length]);

  function go(i) {
    const t = trackRef.current;
    if (!t) return;
    const target = Math.max(0, Math.min(pages - 1, i));
    t.scrollTo({ left: target * t.clientWidth, behavior: "smooth" });
  }

  if (!items.length) return null;
  return (
    <section className={`slider ${background ? "has-bg" : ""}`} style={background ? { backgroundImage: `url("${background}")` } : undefined}>
      <div className="blk-wrap wide">
        {accent || heading ? (
          <div className="head">
            <SectionHeading accent={accent} heading={heading} lined={lined} />
          </div>
        ) : null}
        <div className="viewport">
          {pages > 1 ? (
            <button type="button" className="nav prev" aria-label="Previous cards" onClick={() => go(page - 1)} disabled={page === 0}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
            </button>
          ) : null}
          <ul className="track" ref={trackRef} onScroll={measure}>
            {items.map((it, i) => {
              const label = it.linkLabel || linkLabel;
              return (
                <li key={i} className="cs-card">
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
                  {it.title ? <h3 className="title">{it.title}</h3> : null}
                  {it.text ? <p className="text">{it.text}</p> : null}
                  {it.href && label ? (
                    <a className="more" href={it.href} {...linkProps(it.href)} aria-label={it.title ? `${label}: ${it.title}` : undefined}>
                      {label}
                    </a>
                  ) : null}
                </li>
              );
            })}
          </ul>
          {pages > 1 ? (
            <button type="button" className="nav next" aria-label="Next cards" onClick={() => go(page + 1)} disabled={page >= pages - 1}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
            </button>
          ) : null}
        </div>
        {pages > 1 ? (
          <div className="dots" role="group" aria-label="Choose a page of cards">
            {Array.from({ length: pages }, (_, i) => (
              <button key={i} type="button" className={`dot ${i === page ? "on" : ""}`} aria-label={`Page ${i + 1} of ${pages}`} aria-current={i === page ? "true" : undefined} onClick={() => go(i)} />
            ))}
          </div>
        ) : null}
      </div>

      <style jsx>{`
        .slider {
          padding: 2.5rem 0 3.1rem;
          background-size: cover;
          background-position: center;
        }
        .slider.has-bg {
          background-color: #f8fbff;
        }
        .head {
          margin-bottom: 1.6rem;
        }
        .viewport {
          position: relative;
        }
        .track {
          display: grid;
          grid-auto-flow: column;
          grid-auto-columns: calc((100% - 2 * 1.9rem) / 3);
          gap: 1.9rem;
          margin: 0;
          padding: 0;
          list-style: none;
          overflow-x: auto;
          scroll-snap-type: x mandatory;
          scroll-behavior: smooth;
          scrollbar-width: none;
        }
        .track::-webkit-scrollbar {
          display: none;
        }
        .cs-card {
          scroll-snap-align: start;
          display: flex;
          flex-direction: column;
          min-width: 0;
          padding-bottom: 1.25rem;
        }
        .thumb {
          display: block;
          overflow: hidden;
        }
        .thumb img {
          display: block;
          width: 100%;
          aspect-ratio: 380 / 262;
          object-fit: cover;
          transition: transform 0.4s ease;
        }
        .cs-card:hover .thumb img {
          transform: scale(1.04);
        }
        .title {
          margin: 0.6rem 0 0;
          padding: 0 0.625rem;
          font-size: 1rem;
          font-weight: 500;
          line-height: 1.5;
          letter-spacing: 0.005em;
          color: #464646;
          text-align: justify;
        }
        .text {
          margin: 0.4rem 0 0;
          padding: 0 0.625rem;
          font-size: 0.8125rem;
          line-height: 1.5;
          color: #555;
        }
        .more {
          align-self: flex-start;
          margin-top: 1rem;
          padding: 0 0.625rem;
          font-size: 0.875rem;
          font-weight: 500;
          color: #e8002f;
          text-decoration: none;
        }
        .more:hover {
          text-decoration: underline;
        }
        .nav {
          position: absolute;
          top: 30%;
          z-index: 2;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 2.25rem;
          height: 2.25rem;
          padding: 0;
          border: 1px solid #d0d0d0;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.92);
          cursor: pointer;
          transition: opacity 0.2s ease;
        }
        .nav svg {
          width: 1rem;
          height: 1rem;
          fill: none;
          stroke: #231f20;
          stroke-width: 2;
        }
        .nav:disabled {
          opacity: 0;
          pointer-events: none;
        }
        .prev {
          left: -1.1rem;
        }
        .next {
          right: -1.1rem;
        }
        .dots {
          display: flex;
          justify-content: center;
          gap: 0.4rem;
          margin-top: 1.25rem;
        }
        .dot {
          width: 0.75rem;
          height: 0.75rem;
          padding: 0;
          border: 1px solid #959595;
          border-radius: 50%;
          background: transparent;
          cursor: pointer;
        }
        .dot.on {
          border-color: #e8002f;
          background: radial-gradient(circle, #e8002f 0 45%, transparent 50%);
        }
        .dot:focus-visible,
        .nav:focus-visible,
        .more:focus-visible {
          outline: 2px solid #e8002f;
          outline-offset: 2px;
        }
        @media (max-width: 1000px) {
          .track {
            grid-auto-columns: calc((100% - 1.25rem) / 2);
            gap: 1.25rem;
          }
        }
        @media (max-width: 600px) {
          .track {
            grid-auto-columns: 100%;
          }
          .prev {
            left: 0.25rem;
          }
          .next {
            right: 0.25rem;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .track {
            scroll-behavior: auto;
          }
          .thumb img {
            transition: none;
          }
        }
      `}</style>
    </section>
  );
}
