"use client";

import { useEffect, useRef, useState } from "react";

const SWIPE_PX = 50;
const MIN_INTERVAL = 2000;

export default function HeroCarousel({ slides = [], interval = 6000 }) {
  const items = slides.filter((s) => s && s.image);
  const count = items.length;
  // `prev` stays visible underneath while the new slide fades in on top.
  const [{ index, prev }, setPos] = useState({ index: 0, prev: null });
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const touchX = useRef(null);

  function go(next) {
    if (count < 2) return;
    const i = ((next % count) + count) % count;
    setPos((p) => (p.index === i ? p : { index: i, prev: p.index }));
  }

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Restart the timer after every slide change, including manual ones.
  useEffect(() => {
    if (count < 2 || paused || reducedMotion) return;
    const t = setTimeout(() => go(index + 1), Math.max(MIN_INTERVAL, Number(interval) || 6000));
    return () => clearTimeout(t);
  }, [index, count, paused, reducedMotion, interval]);

  if (!count) return null;

  return (
    <section
      className="hero"
      aria-roledescription="carousel"
      aria-label="Highlights"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(index + 1);
        if (e.key === "ArrowLeft") go(index - 1);
      }}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > SWIPE_PX) go(index + (dx < 0 ? 1 : -1));
      }}
    >
      {items.map((s, i) => {
        const active = i === index;
        const external = /^https?:\/\//i.test(s.buttonHref || "");
        return (
          <div
            key={i}
            className={`slide${active ? " is-active" : ""}${i === prev ? " is-prev" : ""}`}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            aria-hidden={!active}
            inert={!active}
          >
            <img
              className="bg"
              src={s.image}
              alt=""
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : "auto"}
            />
            <div className="inner">
              {s.titleImage ? (
                <img className="title-img" src={s.titleImage} alt={s.title || ""} />
              ) : s.title ? (
                <h2 className="title">{s.title}</h2>
              ) : null}
              {s.subtitle ? <p className="subtitle">{s.subtitle}</p> : null}
              {s.buttonLabel && s.buttonHref ? (
                <a className="btn" href={s.buttonHref} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  {s.buttonLabel}
                </a>
              ) : null}
            </div>
          </div>
        );
      })}

      {count > 1 && (
        <div className="dots">
          {items.map((s, i) => (
            <button
              key={i}
              type="button"
              className={`dot${i === index ? " is-active" : ""}`}
              aria-label={`Go to slide ${i + 1}${s.title ? `: ${s.title}` : ""}`}
              aria-current={i === index ? "true" : undefined}
              onClick={() => go(i)}
            />
          ))}
        </div>
      )}

      <style jsx>{`
        .hero {
          position: relative;
          overflow: hidden;
          /* Live: a 1920×713 slide (37.14vw) whose top 40px sits under the 45px header bar. */
          height: clamp(320px, calc(37.14vw - 40px), 900px);
          background: #0b1736;
          color: #fff;
          font-family: "Georama", Arial, Helvetica, sans-serif;
          font-stretch: semi-expanded;
          touch-action: pan-y;
        }

        .slide {
          position: absolute;
          inset: 0;
          z-index: 0;
          opacity: 0;
          visibility: hidden;
        }
        .slide.is-prev {
          opacity: 1;
          visibility: visible;
        }
        .slide.is-active {
          z-index: 1;
          opacity: 1;
          visibility: visible;
          transition: opacity 0.9s ease;
        }
        .bg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: 50% 87.5%;
        }

        .inner {
          position: relative;
          box-sizing: border-box;
          max-width: 1240px;
          height: 100%;
          margin: 0 auto;
          padding: clamp(24px, 6vw, 140px) 20px 0;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: flex-start;
          text-shadow: 0 1px 12px rgba(0, 0, 0, 0.35);
        }
        .inner > * {
          opacity: 0;
          transform: translateY(16px);
        }
        .slide.is-active .inner > *,
        .slide.is-prev .inner > * {
          opacity: 1;
          transform: none;
        }
        .slide.is-active .inner > * {
          transition: opacity 0.6s ease 0.35s, transform 0.6s ease 0.35s;
        }

        .title {
          margin: 0;
          max-width: 18ch;
          font-size: 2rem;
          font-weight: 600;
          line-height: 1.1;
          letter-spacing: 0.01em;
        }
        .title-img {
          display: block;
          width: clamp(220px, 34vw, 560px);
          height: auto;
        }
        .subtitle {
          margin: 0.5rem 0 0;
          max-width: 32ch;
          font-size: 1.25rem;
          font-weight: 400;
          line-height: 1.3;
        }
        /* Live: a 40px-tall square red button in DM Sans bold, 14px, 20px either side. */
        .btn {
          margin-top: clamp(16px, 2.1vw, 40px);
          padding: 0 1.25rem;
          font-family: "DM Sans", "Georama", Arial, Helvetica, sans-serif;
          font-stretch: normal;
          font-size: 0.875rem;
          font-weight: 700;
          line-height: 2.5rem;
          color: #fff;
          text-decoration: none;
          text-shadow: none;
          background: #e8002f;
          transition: background 0.2s ease;
        }
        .slide.is-active .inner > .btn {
          transition: opacity 0.6s ease 0.5s, transform 0.6s ease 0.5s, background 0.2s ease;
        }
        .btn:hover {
          background: #c8022a;
        }
        .btn:focus-visible {
          outline: 2px solid #fff;
          outline-offset: 3px;
        }

        .dots {
          position: absolute;
          left: 50%;
          bottom: clamp(10px, 1.5vw, 32px);
          z-index: 2;
          display: flex;
          transform: translateX(-50%);
        }
        .dot {
          display: grid;
          place-items: center;
          width: 18px;
          height: 24px;
          padding: 0;
          border: 0;
          background: none;
          cursor: pointer;
        }
        .dot::before {
          content: "";
          box-sizing: border-box;
          width: 12px;
          height: 12px;
          border: 2px solid #fff;
          border-radius: 50%;
          background: transparent;
          transition: background 0.2s ease;
        }
        .dot:hover::before {
          background: rgba(255, 255, 255, 0.5);
        }
        .dot.is-active::before {
          background: #fff;
        }
        .dot:focus-visible {
          outline: 2px solid #fff;
          outline-offset: 1px;
          border-radius: 4px;
        }

        @media (min-width: 1600px) {
          .title {
            font-size: 2.5rem;
          }
          .subtitle {
            font-size: 1.5rem;
          }
          .btn {
            font-size: 1rem;
          }
        }
        @media (max-width: 1000px) {
          .title {
            font-size: 1.75rem;
          }
          .subtitle {
            font-size: 1.125rem;
          }
        }
        @media (max-width: 600px) {
          .title {
            font-size: 1.5rem;
          }
          .subtitle {
            font-size: 1rem;
          }
          .btn {
            font-size: 0.8125rem;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .slide.is-active,
          .slide.is-active .inner > *,
          .slide.is-active .inner > .btn {
            transition: none;
          }
        }
      `}</style>
    </section>
  );
}
