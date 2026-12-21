"use client";

import { useEffect, useId, useRef, useState } from "react";
import RichText from "./RichText";
import SectionHeading from "./SectionHeading";

export function slugify(s = "") {
  return String(s)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const hasContent = (t) => Boolean(t && (t.image || t.heading || (t.text && t.text.trim())));

// "Our Services": a scrolling strip of tab names over a wide photo with a white text card.
// A tab with no content of its own but a link opens that page instead (used on service pages).
export default function ServiceTabs({ block }) {
  const { accent, heading, tabs = [], active = 0 } = block;
  const uid = useId();
  const firstWithContent = Math.max(0, tabs.findIndex(hasContent));
  const [current, setCurrentRaw] = useState(hasContent(tabs[active]) ? active : firstWithContent);
  // As on the live site, the open tab is only highlighted once a visitor has picked one.
  const [picked, setPicked] = useState(false);
  const setCurrent = (i) => {
    setCurrentRaw(i);
    setPicked(true);
  };
  const stripRef = useRef(null);
  const tabRefs = useRef([]);

  // Open the tab named in the address (#air-express) and scroll to it.
  // Also when only the #part changes (a footer link to another tab of the page being viewed).
  useEffect(() => {
    const open = () => {
      const hash = decodeURIComponent((location.hash || "").slice(1));
      if (!hash) return;
      const i = tabs.findIndex((t) => slugify(t.label) === hash && hasContent(t));
      if (i >= 0) {
        setCurrent(i);
        requestAnimationFrame(() => document.getElementById(`${uid}-strip`)?.scrollIntoView({ block: "start" }));
      }
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabs, uid]);

  // Keep the active tab in view in the strip.
  useEffect(() => {
    const el = tabRefs.current[current];
    const strip = stripRef.current;
    if (!el || !strip) return;
    const l = el.offsetLeft - strip.offsetLeft;
    if (l < strip.scrollLeft || l + el.offsetWidth > strip.scrollLeft + strip.clientWidth) {
      strip.scrollTo({ left: Math.max(0, l - 24), behavior: "smooth" });
    }
  }, [current]);

  function scrollStrip(dir) {
    const s = stripRef.current;
    if (s) s.scrollBy({ left: dir * Math.max(200, s.clientWidth * 0.6), behavior: "smooth" });
  }

  function onKey(e, i) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const step = e.key === "ArrowRight" ? 1 : -1;
    for (let k = 1; k <= tabs.length; k++) {
      const j = (i + step * k + tabs.length) % tabs.length;
      if (hasContent(tabs[j]) || tabs[j].href) {
        tabRefs.current[j]?.focus();
        if (hasContent(tabs[j])) setCurrent(j);
        break;
      }
    }
  }

  const tab = tabs[current];
  if (!tabs.length) return null;

  return (
    <section className="tabs-block">
      {accent || heading ? (
        <div className="blk-wrap head">
          <SectionHeading accent={accent} heading={heading} accentLast={block.accentLast} accentColor={block.accentColor} size={block.size} lined={block.lined !== false} />
        </div>
      ) : null}

      <div className="blk-wrap wide">
        <div className="strip-wrap" id={`${uid}-strip`}>
          <button type="button" className="arrow prev" aria-label="Scroll tabs left" onClick={() => scrollStrip(-1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" /><path d="M13.5 8l-4 4 4 4" /></svg>
          </button>
          <div className="strip" ref={stripRef} role="tablist" aria-label={heading || "Services"}>
            {tabs.map((t, i) => {
              const own = hasContent(t);
              const selected = i === current;
              if (!own && t.href) {
                return (
                  <a key={i} ref={(el) => (tabRefs.current[i] = el)} className="tab" href={t.href} onKeyDown={(e) => onKey(e, i)}>
                    {t.label}
                  </a>
                );
              }
              return (
                <button
                  key={i}
                  ref={(el) => (tabRefs.current[i] = el)}
                  type="button"
                  role="tab"
                  id={`${uid}-tab-${i}`}
                  aria-selected={selected}
                  aria-controls={`${uid}-panel`}
                  tabIndex={selected ? 0 : -1}
                  className={`tab ${selected && picked ? "is-active" : ""}`}
                  onClick={() => setCurrent(i)}
                  onKeyDown={(e) => onKey(e, i)}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
          <button type="button" className="arrow next" aria-label="Scroll tabs right" onClick={() => scrollStrip(1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" /><path d="M10.5 8l4 4-4 4" /></svg>
          </button>
        </div>

        {tab ? (
          <div className="panel" role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${current}`} key={current}>
            {tab.image ? <img className="panel-img" src={tab.image} alt={tab.imageAlt || ""} /> : null}
            <div className={`tab-card ${tab.image ? "" : "no-img"}`}>
              {tab.heading ? <h3 className="tab-card-title">{tab.heading}</h3> : null}
              <div className="tab-card-text">
                <RichText text={tab.text} />
              </div>
              {tab.features && tab.features.length ? (
                <div className="features">
                  {tab.featuresTitle ? <h4 className="features-title">{tab.featuresTitle}</h4> : null}
                  <ul className="feature-list">
                    {tab.features.map((f, j) => (
                      <li key={j}>
                        {f.icon ? <img src={f.icon} alt="" /> : null}
                        <span>{f.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {tab.gallery && tab.gallery.length ? (
                <div className="features">
                  {tab.galleryTitle ? <h4 className="features-title">{tab.galleryTitle}</h4> : null}
                  <ul className="logo-row">
                    {tab.gallery.map((g, j) => (
                      <li key={j}>
                        <img src={g.image} alt={g.alt || ""} loading="lazy" />
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      <style jsx>{`
        .tabs-block {
          padding: 0 0 0.9375rem;
        }
        .tabs-block .head {
          padding-top: 2.875rem;
          padding-bottom: 1.625rem;
        }
        .strip-wrap {
          position: relative;
          background: #f6f6f6;
          border-bottom: 1px solid #ccc;
        }
        .strip {
          display: flex;
          min-width: 0;
          margin-bottom: -1px;
          overflow-x: auto;
          scroll-behavior: smooth;
          scrollbar-width: none;
        }
        .strip::-webkit-scrollbar {
          display: none;
        }
        .strip :global(.tab) {
          flex: 0 0 auto;
          margin: 0;
          padding: 1rem 2.5rem 1.0625rem;
          border: 0;
          border-bottom: 1px solid transparent;
          background: #f6f6f6;
          font: inherit;
          font-size: 0.875rem;
          font-weight: 700;
          line-height: 1.3125rem;
          color: #231f20;
          text-decoration: none;
          white-space: nowrap;
          cursor: pointer;
          transition: all 0.4s;
        }
        .strip :global(.tab:hover) {
          color: #e8002f;
        }
        .strip :global(.tab.is-active) {
          color: #e8002f;
          border-bottom-color: #e8002f;
        }
        .strip :global(.tab:focus-visible) {
          outline: 2px solid #e8002f;
          outline-offset: -2px;
        }
        .arrow {
          position: absolute;
          top: 0.625rem;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 2rem;
          height: 2rem;
          padding: 0;
          border: 0;
          background: #f6f6f6;
          cursor: pointer;
          transition: all 0.4s;
        }
        .arrow.prev {
          left: 0;
        }
        .arrow.next {
          right: 0;
        }
        .arrow svg {
          width: 1.375rem;
          height: 1.375rem;
          fill: none;
          stroke: #231f20;
          stroke-width: 1.5;
        }
        .arrow:focus-visible {
          outline: 2px solid #e8002f;
          outline-offset: -2px;
        }
        .panel {
          animation: tab-in 0.35s ease;
        }
        @keyframes tab-in {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: none;
          }
        }
        .panel-img {
          display: block;
          width: 100%;
          height: 21.3rem;
          object-fit: cover;
        }
        .tab-card {
          position: relative;
          margin: -3.125rem 3.125rem 0;
          padding: 2.5rem 2.8125rem 1rem;
          background: #fff;
        }
        .tab-card.no-img {
          margin-top: 0;
        }
        .tab-card-title {
          margin: 0 0 0.25rem;
          font-size: 1.125rem;
          font-weight: 700;
          line-height: 1.5rem;
          color: #202020;
        }
        .tab-card-text {
          font-size: 0.75rem;
          line-height: 1.5;
          color: #464646;
          text-align: justify;
        }
        .features {
          margin-top: 1.25rem;
        }
        .features-title {
          margin: 0 0 1rem;
          font-size: 1rem;
          font-weight: 600;
          color: #e8002f;
        }
        .feature-list {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 1rem 1.5rem;
          margin: 0;
          padding: 0;
          list-style: none;
        }
        .feature-list li {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          font-size: 0.8125rem;
          line-height: 1.4;
          color: #464646;
        }
        .feature-list img {
          flex: 0 0 auto;
          width: 2.8rem;
          height: 2.8rem;
          object-fit: contain;
        }
        .logo-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 1rem 1.5rem;
          margin: 0;
          padding: 0;
          list-style: none;
        }
        .logo-row img {
          display: block;
          max-width: 10rem;
          max-height: 5rem;
          object-fit: contain;
        }
        @media (max-width: 1000px) {
          .feature-list {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (max-width: 767px) {
          .strip :global(.tab) {
            padding: 0.85rem 1.25rem;
            font-size: 0.875rem;
          }
          .panel-img {
            height: 12rem;
          }
          .tab-card {
            margin: 0;
            padding: 1.25rem 0 0;
          }
          .tab-card-text {
            text-align: left;
          }
          .feature-list {
            grid-template-columns: 1fr;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .panel {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}
