"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { linkProps } from "./RichText";
import SectionHeading from "./SectionHeading";
import { prefersReducedMotion } from "./useInView";

// A full-width row of photo cards that moves on by itself: "A comprehensive outlook" on Investor
// Relations, and (variant "tall") "Solutions That Drive Progress" on the home page.
// Live settings: 5 cards in view (6 from 1600px on Investor Relations, 4 below 1201px, 1 on
// phones), loops, moves one card every 3s and takes 1.5s to slide. Hovering a card darkens it,
// fades in its icon, text and "Read More", and slides the title up (0.6s).
const AUTOPLAY_MS = 3000;
const SLIDE_MS = 1500;
const SWIPE_PX = 40;

function usePerView(xl) {
  const [n, setN] = useState(5);
  useEffect(() => {
    const steps = [
      ["(min-width: 1600px)", xl],
      ["(min-width: 1201px)", 5],
      ["(min-width: 768px)", 4],
    ];
    const mqs = steps.map(([q]) => window.matchMedia(q));
    const set = () => {
      const i = mqs.findIndex((m) => m.matches);
      setN(i === -1 ? 1 : steps[i][1]);
    };
    set();
    mqs.forEach((m) => m.addEventListener("change", set));
    return () => mqs.forEach((m) => m.removeEventListener("change", set));
  }, [xl]);
  return n;
}

export default function HoverCarousel({ block }) {
  const { accent, heading, items = [], linkLabel = "Read More", variant } = block;
  const tall = variant === "tall";
  const autoplayMs = Math.max(1500, Number(block.interval) || AUTOPLAY_MS);
  const perView = usePerView(tall ? 5 : 6);
  const n = items.length;
  // Live keeps moving even when every card fits (home: 5 cards, 5 in view).
  const loops = n > 1 && n >= perView;
  // index = first card in view; runs into the copies at the end, then jumps back unseen.
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const busy = useRef(false);
  const touchX = useRef(null);
  useEffect(() => setReduced(prefersReducedMotion()), []);

  useEffect(() => {
    setAnimate(false);
    setIndex(0);
  }, [perView]);

  function onSlid() {
    busy.current = false;
    if (index >= n) {
      setAnimate(false);
      setIndex(index - n);
    }
  }
  // Safety net if transitionend doesn't fire (for example in a background tab).
  useEffect(() => {
    if (!busy.current) return;
    const t = setTimeout(onSlid, SLIDE_MS + 100);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  function moveTo(i) {
    busy.current = true;
    setAnimate(true);
    setIndex(i);
  }
  // One card forwards or back (swipe). Going back from the first card first jumps, unseen, to
  // its copy at the end of the row.
  function step(d) {
    if (!loops) return;
    if (d > 0) return moveTo(index + 1);
    if (index > 0) return moveTo(index - 1);
    setAnimate(false);
    setIndex(n);
    requestAnimationFrame(() => requestAnimationFrame(() => moveTo(n - 1)));
  }

  // Pauses while the pointer or keyboard focus is on the cards, so a card can be read and hovered.
  useEffect(() => {
    if (!loops || paused || reduced) return;
    const t = setTimeout(() => moveTo(index + 1), autoplayMs + (animate ? SLIDE_MS : 0));
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loops, paused, reduced, index, animate, autoplayMs]);

  if (!n) return null;
  const shown = loops ? [...items, ...items.slice(0, perView)] : items;

  return (
    <section className={`hover-carousel${tall ? " tall" : ""}`} aria-label={[accent, heading].filter(Boolean).join(" ") || undefined}>
      {accent || heading ? (
        <div className="blk-wrap head">
          <SectionHeading
            accent={accent}
            heading={heading}
            accentLast={block.accentLast}
            accentColor={block.accentColor}
            size={block.size}
            lined={block.lined !== false}
          />
        </div>
      ) : null}
      <div
        className="viewport"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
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
        <ul
          className="track"
          style={{
            "--per": perView,
            transform: `translateX(calc(${-index} * 100% / var(--per)))`,
            transitionDuration: animate && !reduced ? `${SLIDE_MS}ms` : "0ms",
          }}
          onTransitionEnd={(e) => e.target === e.currentTarget && onSlid()}
        >
          {shown.map((it, i) => {
            // The copies at the end only fill the loop: hidden from screen readers and the keyboard.
            const copy = i >= n;
            const lines = String(it.label || "").split("\n");
            const inner = (
              <>
                <span className="hc-content">
                  {it.icon ? <img className="icon" src={it.icon} alt="" loading="lazy" /> : null}
                  <span className="title">
                    {lines.map((l, j) => (
                      <Fragment key={j}>
                        {j > 0 ? <br /> : null}
                        {l}
                      </Fragment>
                    ))}
                  </span>
                  {it.text ? <span className="text">{it.text}</span> : null}
                </span>
                {it.href ? <span className="more">{it.linkLabel || linkLabel}</span> : null}
              </>
            );
            const style = it.image ? { backgroundImage: `url("${it.image}")` } : undefined;
            // Keyboard focus on a card that is out of view brings it into view.
            const onFocus = (e) => {
              if (copy || !loops || !e.currentTarget.matches(":focus-visible")) return;
              if (i < index || i >= index + perView) moveTo(i);
            };
            return (
              <li key={i} className="slide" aria-hidden={copy ? "true" : undefined}>
                {it.href ? (
                  <a className="hc-card" href={it.href} {...linkProps(it.href)} style={style} tabIndex={copy ? -1 : undefined} onFocus={onFocus}>
                    {inner}
                  </a>
                ) : (
                  <div className="hc-card" style={style}>
                    {inner}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <style jsx>{`
        .hover-carousel {
          padding: 0;
          /* Investor Relations card; "tall" (home) overrides these below. */
          --card-h: 21.25rem;
          --rest-y: 7.515625rem;
        }
        .hover-carousel.tall {
          padding-top: 3.6875rem;
          --card-h: 24.8125rem;
          --rest-y: 10.7625rem;
        }
        .hover-carousel .head {
          margin-bottom: 0.375rem;
        }
        .hover-carousel.tall .head {
          margin-bottom: 1rem;
        }
        .viewport {
          overflow: hidden;
          touch-action: pan-y;
        }
        .track {
          display: flex;
          margin: 0;
          padding: 0;
          list-style: none;
          transition-property: transform;
          transition-timing-function: ease;
        }
        .slide {
          flex: 0 0 calc(100% / var(--per));
          min-width: 0;
          padding: 1.25rem 0;
          box-sizing: border-box;
        }
        .hc-card {
          position: relative;
          display: block;
          height: var(--card-h);
          box-sizing: border-box;
          padding: 5rem 0.125rem 6.25rem;
          border-right: 1px solid rgba(255, 255, 255, 0.3);
          overflow: hidden;
          background-color: #231f20;
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
          color: #fff;
          text-align: center;
          text-decoration: none;
          transition: all 0.4s;
        }
        .hc-card::before {
          content: "";
          position: absolute;
          inset: 0;
          background: rgba(0, 0, 0, 0.66);
          opacity: 0;
          transition: opacity 0.4s ease;
        }
        .hc-content {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          transform: translateY(var(--rest-y));
          transition: all 0.6s ease;
        }
        .icon {
          display: block;
          height: 4.375rem;
          width: auto;
          opacity: 0;
          transition: opacity 0.4s;
        }
        .title {
          display: block;
          margin: 0.25rem 0.3125rem 0;
          font-size: 0.6875rem;
          font-weight: 700;
          line-height: 1.3125rem;
        }
        .tall .title {
          /* live: a 23px title row with the text sitting low in it, then 20px to the text */
          margin: 0 0.3125rem 1.3125rem;
          padding-top: 0.375rem;
          font-size: 0.8125rem;
          line-height: 0.975rem;
        }
        /* Home: three lines of text under the title, shown on hover. */
        .text {
          display: -webkit-box;
          align-self: stretch;
          margin: 0 0.3125rem;
          overflow: hidden;
          font-size: 0.875rem;
          line-height: 1.640625rem;
          opacity: 0;
          transition: opacity 0.4s;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
        }
        .more {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 3.125rem;
          font-size: 0.875rem;
          line-height: 1.25rem;
          opacity: 0;
          transition: opacity 0.4s;
        }
        .hc-card:hover::before,
        .hc-card:focus-visible::before,
        .hc-card:hover .icon,
        .hc-card:focus-visible .icon,
        .hc-card:hover .text,
        .hc-card:focus-visible .text,
        .hc-card:hover .more,
        .hc-card:focus-visible .more {
          opacity: 1;
        }
        .hc-card:hover .hc-content,
        .hc-card:focus-visible .hc-content {
          transform: none;
        }
        .hc-card:focus-visible {
          outline: 2px solid #fff;
          outline-offset: -4px;
        }
        /* No underline on hover (beats the page-wide link hover rule). */
        .hover-carousel .hc-card:hover {
          text-decoration: none;
        }
        @media (prefers-reduced-motion: reduce) {
          .hc-content,
          .hc-card::before,
          .icon,
          .text,
          .more {
            transition: none;
          }
        }
      `}</style>
    </section>
  );
}
