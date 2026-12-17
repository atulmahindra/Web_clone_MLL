"use client";

import { useEffect, useRef, useState } from "react";

const DEFAULT_INTERVAL = 6000;
const SLIDE_MS = 900;
const SWIPE_PX = 40;

function linkProps(href = "") {
  return /^https?:\/\//i.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

function Chevron({ dir }) {
  return (
    <svg width="8" height="10" viewBox="0 0 8 10" aria-hidden="true">
      <path d={dir < 0 ? "M5.5 1 1.5 5l4 4" : "M2.5 1l4 4-4 4"} fill="none" stroke="currentColor" strokeWidth="0.9" />
    </svg>
  );
}

// "Our Ignited Minds At Work": two-line heading | divider | text + Read More,
// then an endless carousel of people cards (photo, quote, name, department)
// with prev/next arrows. Autoplay pauses on hover, focus and touch.
export default function PeopleSection({ block }) {
  const { headingAccent, heading, text, linkLabel, linkHref, items = [], interval } = block;
  const n = items.length;
  const loop = n > 1;
  // Three copies of the cards: we move through the middle one and, after a step
  // crosses into a neighbouring copy, jump back by n without animating.
  const copies = loop ? [0, 1, 2] : [1];
  const [pos, setPos] = useState({ index: loop ? n : 0, animate: true });
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const trackRef = useRef(null);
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
    const t = setTimeout(() => step(1), Math.max(2000, Number(interval) || DEFAULT_INTERVAL));
    return () => clearTimeout(t);
  }, [pos.index, paused, reducedMotion, loop, interval]);

  // Once a move lands outside the middle copy, jump to the same card in the middle copy.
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

  // Keyboard focus on a card that is out of view brings it into view.
  function onCardFocus(e, i) {
    if (!loop || !e.target.matches(":focus-visible")) return;
    const per = parseFloat(getComputedStyle(trackRef.current).getPropertyValue("--per")) || 3;
    const at = n + i;
    if (at < pos.index || at > pos.index + Math.ceil(per) - 1) setPos({ index: at, animate: true });
  }

  const label = [headingAccent, heading].filter(Boolean).join(" ") || "Our people";

  return (
    <section className="people" aria-label={label}>
      <div className="inner">
        <div className="head">
          <div className="head-title">
            {(headingAccent || heading) && (
              <h2 className="people-heading">
                {headingAccent ? <span className="accent">{headingAccent}</span> : null}
                {headingAccent && heading ? <br /> : null}
                {heading ? <span>{heading}</span> : null}
              </h2>
            )}
          </div>
          <div className="head-body">
            {text ? <p className="head-text">{text}</p> : null}
            {linkLabel && linkHref ? (
              <a className="more" href={linkHref} {...linkProps(linkHref)}>
                {linkLabel}
              </a>
            ) : null}
          </div>
        </div>

        <div className="carousel">
          {/* prev / next sit right above the cards, at the top right of the carousel */}
          {loop && (
            <div className="arrows">
              <button type="button" className="arrow" aria-label="Previous people" onClick={() => step(-1)}>
                <Chevron dir={-1} />
              </button>
              <button type="button" className="arrow" aria-label="Next people" onClick={() => step(1)}>
                <Chevron dir={1} />
              </button>
            </div>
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
              ref={trackRef}
              className={`track${pos.animate && !reducedMotion ? " animate" : ""}`}
              style={{ "--index": pos.index }}
            >
              {copies.map((c) =>
                items.map((p, i) => {
                  const clone = c !== 1;
                  return (
                    <div
                      key={`${c}-${i}`}
                      className="slide"
                      aria-hidden={clone || undefined}
                      inert={clone}
                      onFocus={clone ? undefined : (e) => onCardFocus(e, i)}
                    >
                      <article className="person">
                        <a className="photo" href={p.href || "#"} tabIndex={-1} aria-hidden="true" {...linkProps(p.href)}>
                          {p.image ? <img src={p.image} alt="" loading="lazy" /> : <span className="photo-fill" />}
                        </a>
                        {p.quote ? <blockquote className="quote">{p.quote}</blockquote> : null}
                        <p className="name">
                          <a href={p.href || "#"} {...linkProps(p.href)}>
                            {p.name}
                          </a>
                        </p>
                        {p.role ? <p className="role">{p.role}</p> : null}
                      </article>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        /* Live: 60px above the heading row, 25px under the cards, pale blue band. */
        .people {
          padding: 3.75rem 0 0;
          background: #f8fbff;
          color: #464646;
          font-family: "Georama", Arial, Helvetica, sans-serif;
          font-stretch: semi-expanded;
        }
        /* a 1200px row: 1170px of content plus 15px gutters */
        .inner {
          box-sizing: border-box;
          max-width: 76.875rem;
          margin: 0 auto;
          padding: 0 0.9375rem;
        }

        /* heading | grey divider | text */
        .head {
          display: grid;
          grid-template-columns: 34.3333% minmax(0, 1fr);
          margin-bottom: 3.75rem;
        }
        .head-title {
          display: flex;
          align-items: center;
          padding: 0 0.9375rem;
          border-right: 2px solid #7a7979;
        }
        .people-heading {
          margin: 0;
          font-size: 1.25rem;
          font-weight: 700;
          line-height: 1.3333;
          color: #202020;
        }
        .accent {
          color: #e8002f;
        }
        .head-body {
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding-left: 3.4375rem;
        }
        .head-text {
          margin: 0.625rem 0 0.375rem;
          font-size: 0.8125rem;
          font-weight: 400;
          line-height: 1.5;
          text-align: justify;
          color: #464646;
        }
        .more {
          align-self: flex-start;
          padding: 0.625rem 0;
          font-size: 0.875rem;
          font-weight: 500;
          line-height: 1;
          color: #e8002f;
          text-decoration: none;
          transition: color 0.3s;
        }
        .more:hover {
          color: #c8022a;
        }

        .carousel {
          position: relative;
        }
        /* two small outline circles on the top edge of the carousel, at its right */
        .arrows {
          position: absolute;
          z-index: 1;
          top: -0.375rem;
          right: 0.84375rem;
          display: flex;
          gap: 1.4375rem;
        }
        .arrow {
          display: grid;
          place-items: center;
          width: 1.25rem;
          height: 1.25rem;
          padding: 0;
          color: #231f20;
          background: transparent;
          border: 1px solid #231f20;
          border-radius: 50%;
          cursor: pointer;
          transition: color 0.4s ease, border-color 0.4s ease;
        }
        .arrow:hover {
          color: #e8002f;
          border-color: #e8002f;
        }

        /* carousel; the padding leaves room for the hover shadow */
        .viewport {
          margin: 0 -0.9375rem;
          padding: 1.25rem 0 1.5625rem;
          overflow: hidden;
          /* clip (unlike hidden) also stops focus from scrolling the row */
          overflow: clip;
          touch-action: pan-y;
        }
        .track {
          --per: 3;
          display: flex;
          transform: translateX(calc(var(--index) * -100% / var(--per)));
        }
        .track.animate {
          transition: transform ${SLIDE_MS}ms cubic-bezier(0.45, 0.05, 0.25, 1);
        }
        .slide {
          box-sizing: border-box;
          display: flex;
          flex: 0 0 calc(100% / var(--per));
          padding: 0 0.9375rem;
        }

        /* Live: a white card with a 10px frame; hover only adds a soft shadow. */
        .person {
          display: flex;
          flex: 1;
          flex-direction: column;
          min-width: 0;
          padding: 0.625rem 0.625rem 0.8125rem;
          background: #fff;
          transition: box-shadow 0.4s ease;
        }
        .person:hover,
        .person:focus-within {
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.25);
        }
        .photo {
          display: block;
          margin-bottom: 0.625rem;
          overflow: hidden;
          background: #f4efe6;
        }
        .photo img,
        .photo-fill {
          display: block;
          width: 100%;
          aspect-ratio: 6 / 5;
          object-fit: cover;
          object-position: center top;
        }
        .quote {
          display: -webkit-box;
          margin: 0 0 0.625rem;
          padding: 0 0.125rem;
          font-size: 0.8125rem;
          font-style: italic;
          font-weight: 300;
          line-height: 1.5;
          letter-spacing: 0.005em;
          text-align: justify;
          color: #464646;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .name {
          margin: auto 0 0;
          padding-top: 0.9375rem;
          font-size: 0.9375rem;
          font-weight: 700;
          line-height: 1.3;
        }
        .name a {
          color: #e8002f;
          text-decoration: none;
        }
        .name a:hover {
          text-decoration: underline;
        }
        .role {
          margin: 0.375rem 0;
          font-size: 0.8125rem;
          font-weight: 300;
          line-height: 1.25;
          color: #000;
        }

        .arrow:focus-visible,
        .more:focus-visible,
        .name a:focus-visible {
          outline: 2px solid #e8002f;
          outline-offset: 2px;
        }

        @media (max-width: 767px) {
          .people {
            padding-top: 2.5rem;
          }
          .head {
            grid-template-columns: 1fr;
          }
          .head-title {
            justify-content: center;
            padding: 0 0 0.75rem;
            border-right: 0;
            text-align: center;
          }
          .head-body {
            padding-left: 0;
          }
          .track {
            --per: 2;
          }
        }
        @media (max-width: 560px) {
          .people-heading {
            font-size: 1.125rem;
          }
        }
        @media (max-width: 480px) {
          .track {
            --per: 1;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .person,
          .photo img {
            transition: none;
          }
          .person:hover,
          .person:focus-within {
            transform: none;
          }
        }
      `}</style>
    </section>
  );
}
