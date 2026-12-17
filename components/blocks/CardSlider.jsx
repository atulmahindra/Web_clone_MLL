"use client";

import { useEffect, useRef, useState } from "react";
import { linkProps } from "./RichText";
import SectionHeading from "./SectionHeading";
import { prefersReducedMotion } from "./useInView";

// Live settings (wgl-carousel): 3 cards per view (2 at ≤768px), moves 3 at a time, loops,
// plays by itself every 10s and takes 3s to slide.
const AUTOPLAY_MS = 10000;
const SLIDE_MS = 3000;

function usePerView() {
  const [n, setN] = useState(3);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const set = () => setN(mq.matches ? 2 : 3);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);
  return n;
}

// A sliding row of photo cards with dots, e.g. "Stories of Igniting Success".
export default function CardSlider({ block }) {
  const { accent, heading, items = [], background, linkLabel = "Read More", lined } = block;
  const perView = usePerView();
  const n = items.length;
  const loops = n > perView;
  const pages = loops ? Math.ceil(n / perView) : 1;
  // index = first visible card; may run into the cloned cards at the end while sliding.
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const busy = useRef(false);
  useEffect(() => setReduced(prefersReducedMotion()), []);

  // Slide to a card index (with the 3s transition), wrapping through the clones.
  function go(target) {
    if (!loops || busy.current) return;
    if (target < 0) {
      // Jump (without animation) to the clone copy of the start, then slide back.
      setAnimate(false);
      setIndex(index + n);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        setAnimate(true);
        busy.current = true;
        setIndex(index + n + target);
      }));
      return;
    }
    busy.current = true;
    setAnimate(true);
    setIndex(target);
  }
  function onSlid() {
    busy.current = false;
    if (index >= n) {
      setAnimate(false);
      setIndex(index - n);
    }
  }
  // Safety net if transitionend doesn't fire (tab hidden, reduced motion).
  useEffect(() => {
    if (!busy.current) return;
    const t = setTimeout(onSlid, SLIDE_MS + 100);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  useEffect(() => {
    if (!loops || paused || reduced) return;
    const t = setInterval(() => go(index + perView), AUTOPLAY_MS);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loops, paused, reduced, index, perView]);

  useEffect(() => {
    setAnimate(false);
    setIndex(0);
  }, [perView]);

  if (!n) return null;
  const shown = loops ? [...items, ...items.slice(0, perView * 2)] : items;
  const page = Math.min(pages - 1, Math.floor((index % n) / perView));

  return (
    <section
      className={`slider ${background ? "has-bg" : ""}`}
      style={background ? { backgroundImage: `url("${background}")` } : undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="blk-wrap wide">
        {accent || heading ? (
          <div className="head">
            <SectionHeading accent={accent} heading={heading} accentLast={block.accentLast} accentColor={block.accentColor} size={block.size} lined={lined} />
          </div>
        ) : null}
        <div className="viewport-wrap">
          <div className="viewport">
            <ul
              className="track"
              style={{
                "--per": perView,
                transform: `translateX(calc(${-index} * (100% + var(--gap)) / var(--per)))`,
                transitionDuration: animate && !reduced ? `${SLIDE_MS}ms` : "0ms",
              }}
              onTransitionEnd={(e) => e.target === e.currentTarget && onSlid()}
            >
              {shown.map((it, i) => {
                const label = it.linkLabel || linkLabel;
                const clone = i >= n;
                const visible = loops ? i >= index && i < index + perView : true;
                return (
                  <li key={i} className="cs-card" aria-hidden={clone || !visible ? "true" : undefined}>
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
                    {it.title ? <p className="title">{it.title}</p> : null}
                    {it.text ? <p className="text">{it.text}</p> : null}
                    {it.href && label ? (
                      <a className="more" href={it.href} {...linkProps(it.href)} tabIndex={clone || !visible ? -1 : undefined} aria-label={it.title ? `${label}: ${it.title}` : undefined}>
                        {label}
                      </a>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
          {loops ? (
            <>
              <button type="button" className="nav prev" aria-label="Previous cards" onClick={() => go(index - perView)}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" /><path d="M13.5 8l-4 4 4 4" /></svg>
              </button>
              <button type="button" className="nav next" aria-label="Next cards" onClick={() => go(index + perView)}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" /><path d="M10.5 8l4 4-4 4" /></svg>
              </button>
            </>
          ) : null}
        </div>
        {pages > 1 ? (
          <div className="dots" role="group" aria-label="Choose a page of cards">
            {Array.from({ length: pages }, (_, i) => (
              <button key={i} type="button" className={`dot ${i === page ? "on" : ""}`} aria-label={`Page ${i + 1} of ${pages}`} aria-current={i === page ? "true" : undefined} onClick={() => go(i * perView)} />
            ))}
          </div>
        ) : null}
      </div>

      <style jsx>{`
        .slider {
          padding: 2.5rem 0 2.375rem;
          background-size: cover;
          background-position: center;
        }
        .slider.has-bg {
          background-color: #f8fbff;
        }
        .head {
          margin-bottom: 1.6rem;
        }
        .viewport-wrap {
          position: relative;
        }
        /* Room around the cards for the hover shadow, as the live carousel has. */
        .viewport {
          margin: -1.25rem -0.9375rem 0;
          padding: 1.25rem 0.9375rem 1.25rem;
          overflow: hidden;
        }
        .track {
          --gap: 1.875rem;
          display: flex;
          gap: var(--gap);
          margin: 0;
          padding: 0;
          list-style: none;
          transition-property: transform;
          transition-timing-function: ease;
          will-change: transform;
        }
        .cs-card {
          flex: 0 0 calc((100% - (var(--per) - 1) * var(--gap)) / var(--per));
          display: flex;
          flex-direction: column;
          min-width: 0;
          padding-bottom: 1.25rem;
          border-bottom: 3px solid transparent;
          transition: all 0.4s;
        }
        .cs-card:hover {
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.25);
        }
        .thumb {
          display: block;
          padding-bottom: 0.625rem;
        }
        .thumb img {
          display: block;
          width: 100%;
          aspect-ratio: 380 / 262;
          object-fit: cover;
        }
        .title,
        .text {
          margin: 0;
          padding: 0.625rem;
          font-size: 0.8125rem;
          font-weight: 400;
          line-height: 1.5;
          letter-spacing: 0.005rem;
          color: #464646;
          text-align: justify;
        }
        .text {
          padding-top: 0;
        }
        .more {
          align-self: flex-start;
          margin-top: 0.9375rem;
          padding: 0 0.625rem 0.625rem;
          font-size: 0.875rem;
          font-weight: 500;
          line-height: 1.3;
          color: #e8002f;
          text-decoration: none;
          transition: all 0.4s;
        }
        .cs-card:hover .more {
          font-weight: 700;
        }
        .nav {
          position: absolute;
          top: 8rem;
          z-index: 2;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 3.4375rem;
          height: 3.4375rem;
          padding: 0;
          border: 0;
          border-radius: 50%;
          background: transparent;
          cursor: pointer;
          transition: all 0.4s;
        }
        .nav svg {
          width: 1.625rem;
          height: 1.625rem;
          fill: none;
          stroke: #959595;
          stroke-width: 1.2;
          transition: stroke 0.4s;
        }
        .nav:hover svg {
          stroke: #231f20;
        }
        .prev {
          left: -0.625rem;
        }
        .next {
          right: 0;
        }
        .dots {
          display: flex;
          justify-content: center;
          gap: 0.375rem;
          margin-top: -0.3125rem;
        }
        .dot {
          position: relative;
          width: 0.75rem;
          height: 0.75rem;
          padding: 0;
          border: 1px solid #959595;
          border-radius: 50%;
          background: transparent;
          cursor: pointer;
          transition: all 0.4s;
        }
        .dot::after {
          content: "";
          position: absolute;
          inset: 1px;
          border-radius: 50%;
          background: transparent;
          transition: all 0.4s;
        }
        .dot.on::after,
        .dot:hover::after {
          background: #e8002f;
        }
        .dot:focus-visible,
        .nav:focus-visible,
        .more:focus-visible {
          outline: 2px solid #e8002f;
          outline-offset: 2px;
        }
        @media (max-width: 768px) {
          .track {
            --gap: 1.25rem;
          }
          .nav {
            top: 4rem;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .cs-card,
          .more,
          .dot,
          .dot::after {
            transition: none;
          }
        }
      `}</style>
    </section>
  );
}
