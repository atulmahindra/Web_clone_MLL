"use client";

import { useEffect, useRef, useState } from "react";

const DEFAULT_INTERVAL = 3000;
const SLIDE_MS = 700;
const SWIPE_PX = 40;

// Full-width row of tall image tiles that auto-scrolls in an endless loop.
// Each tile shows its title; on hover or keyboard focus it darkens and reveals
// the icon, description and "Read More". Hover, focus and touch pause the loop.
export default function SolutionsSection({ block }) {
  const { headingAccent, heading, items = [], interval } = block;
  const n = items.length;
  const loop = n > 1;
  // Three copies of the tiles: we scroll through the middle one and, after a
  // step crosses into a neighbouring copy, jump back by n without animating.
  const copies = loop ? [0, 1, 2] : [1];
  const [pos, setPos] = useState({ index: loop ? n : 0, animate: true });
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const touchX = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  function step(d) {
    if (!loop) return;
    setPos((p) => ({ index: p.index + d, animate: true }));
  }

  // Auto-advance; the timer restarts after every move.
  useEffect(() => {
    if (!loop || paused || reducedMotion) return;
    const t = setTimeout(() => step(1), Math.max(1500, Number(interval) || DEFAULT_INTERVAL));
    return () => clearTimeout(t);
  }, [pos.index, paused, reducedMotion, loop, interval]);

  // Once a slide lands outside the middle copy, jump to the same tile in the middle copy.
  useEffect(() => {
    if (!loop || (pos.index >= n && pos.index < 2 * n)) return;
    const wait = pos.animate && !reducedMotion ? SLIDE_MS : 0;
    const t = setTimeout(() => setPos((p) => ({ index: (((p.index % n) + n) % n) + n, animate: false })), wait);
    return () => clearTimeout(t);
  }, [pos.index, pos.animate, loop, n, reducedMotion]);

  // Turn animation back on after the jump has been painted.
  useEffect(() => {
    if (pos.animate) return;
    let inner;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setPos((p) => ({ ...p, animate: true })));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [pos.animate]);

  return (
    <section className="solutions" aria-label={[headingAccent, heading].filter(Boolean).join(" ") || "Solutions"}>
      {(headingAccent || heading) && (
        <h2 className="solutions-heading">
          {headingAccent ? <span className="accent">{headingAccent}</span> : null}
          {headingAccent && heading ? " " : null}
          {heading}
        </h2>
      )}

      <div
        className="viewport"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false);
        }}
        onTouchStart={(e) => {
          touchX.current = e.touches[0].clientX;
          setPaused(true);
        }}
        onTouchEnd={(e) => {
          const start = touchX.current;
          touchX.current = null;
          setPaused(false);
          if (start === null) return;
          const dx = e.changedTouches[0].clientX - start;
          if (Math.abs(dx) > SWIPE_PX) step(dx < 0 ? 1 : -1);
        }}
      >
        <div
          className={`track${pos.animate && !reducedMotion ? " animate" : ""}`}
          style={{ "--index": pos.index }}
        >
          {copies.map((c) =>
            items.map((it, i) => {
              const clone = c !== 1;
              const external = /^https?:\/\//i.test(it.href || "");
              return (
                <a
                  key={`${c}-${i}`}
                  className="tile"
                  href={it.href || "#"}
                  aria-hidden={clone || undefined}
                  tabIndex={clone ? -1 : undefined}
                  onFocus={
                    clone
                      ? undefined
                      : (e) => {
                          // keyboard focus: bring the tile into view (mouse clicks shouldn't move the row)
                          if (e.currentTarget.matches(":focus-visible")) setPos({ index: n + i, animate: true });
                        }
                  }
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {it.image ? <img className="tile-bg" src={it.image} alt="" /> : null}
                  <span className="tile-content">
                    <span className="reveal">
                      <span className="reveal-inner">
                        {it.icon ? <img className="tile-icon" src={it.icon} alt="" /> : null}
                      </span>
                    </span>
                    <span className="tile-title">{it.title}</span>
                    <span className="reveal">
                      <span className="reveal-inner">
                        {it.text ? <span className="tile-text">{it.text}</span> : null}
                        <span className="tile-more">
                          Read More
                          <svg width="16" height="10" viewBox="0 0 16 10" aria-hidden="true">
                            <path d="M0 5h14M10 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.3" />
                          </svg>
                        </span>
                      </span>
                    </span>
                  </span>
                </a>
              );
            })
          )}
        </div>
      </div>

      <style jsx>{`
        .solutions {
          padding: 1.75rem 0 2.25rem;
          background: #fff;
          font-family: "Georama", Arial, Helvetica, sans-serif;
          font-stretch: semi-expanded;
        }
        .solutions-heading {
          margin: 0 1.25rem 1.5rem;
          font-size: 1.25rem;
          font-weight: 400;
          line-height: 1.2;
          text-align: center;
          color: #231f20;
        }
        .accent {
          color: #d7262e;
        }

        .viewport {
          overflow: hidden;
          /* clip (unlike hidden) also stops focus from scrolling the row */
          overflow: clip;
          touch-action: pan-y;
        }
        .track {
          --per: 5;
          display: flex;
          transform: translateX(calc(var(--index) * -100% / var(--per)));
        }
        .track.animate {
          transition: transform ${SLIDE_MS}ms cubic-bezier(0.45, 0.05, 0.25, 1);
        }

        .tile {
          position: relative;
          /* border inside the width, so every tile is exactly 1/per of the row and steps line up */
          box-sizing: border-box;
          flex: 0 0 calc(100% / var(--per));
          height: clamp(340px, 27.5vw, 520px);
          overflow: hidden;
          color: #fff;
          text-decoration: none;
          background: #222;
          border-right: 1px solid rgba(255, 255, 255, 0.3);
        }
        .tile-bg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.6s ease;
        }
        /* bottom shade for the title; full dark overlay fades in on hover */
        .tile::before,
        .tile::after {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
        }
        .tile::before {
          background: linear-gradient(to top, rgba(0, 0, 0, 0.7) 0%, rgba(0, 0, 0, 0) 45%);
        }
        .tile::after {
          background: rgba(0, 0, 0, 0.66);
          opacity: 0;
          transition: opacity 0.4s ease;
        }

        .tile-content {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 0 1.5rem 2.75rem;
          text-align: center;
        }
        .tile-title {
          font-size: 0.9375rem;
          font-weight: 400;
          line-height: 1.3;
          text-shadow: 0 1px 8px rgba(0, 0, 0, 0.5);
        }

        /* collapsed by default, expands smoothly on hover/focus */
        .reveal {
          display: grid;
          grid-template-rows: 0fr;
          width: 100%;
          transition: grid-template-rows 0.5s ease;
        }
        .reveal-inner {
          display: flex;
          flex-direction: column;
          align-items: center;
          min-height: 0;
          overflow: hidden;
          opacity: 0;
          transition: opacity 0.4s ease;
        }
        .tile-icon {
          width: 3.5rem;
          height: 3.5rem;
          margin-bottom: 1rem;
        }
        .tile-text {
          display: -webkit-box;
          margin-top: 0.75rem;
          font-size: 0.8125rem;
          line-height: 1.5;
          -webkit-line-clamp: 7;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .tile-more {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          margin-top: 1rem;
          padding-top: 0.75rem;
          font-size: 0.8125rem;
          border-top: 1px solid rgba(255, 255, 255, 0.5);
        }

        .tile:hover .tile-bg,
        .tile:focus-visible .tile-bg {
          transform: scale(1.05);
        }
        .tile:hover::after,
        .tile:focus-visible::after {
          opacity: 1;
        }
        .tile:hover .reveal,
        .tile:focus-visible .reveal {
          grid-template-rows: 1fr;
        }
        .tile:hover .reveal-inner,
        .tile:focus-visible .reveal-inner {
          opacity: 1;
        }
        .tile:focus-visible {
          outline: 2px solid #d7262e;
          outline-offset: -2px;
        }

        @media (max-width: 1100px) {
          .track {
            --per: 3;
          }
        }
        @media (max-width: 700px) {
          .track {
            --per: 2;
          }
          .solutions-heading {
            font-size: 1.125rem;
            margin-bottom: 1.25rem;
          }
          .tile-title {
            font-size: 0.875rem;
          }
        }
        @media (max-width: 480px) {
          .track {
            --per: 1.3;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .tile-bg,
          .tile::after,
          .reveal,
          .reveal-inner {
            transition: none;
          }
        }
      `}</style>
    </section>
  );
}
