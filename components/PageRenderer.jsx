"use client";

import { Fragment } from "react";
import HeroCarousel from "./HeroCarousel";
import StoriesSection from "./StoriesSection";
import SolutionsSection from "./SolutionsSection";
import InsightsSection from "./InsightsSection";
import PeopleSection from "./PeopleSection";
import InvestorSection from "./InvestorSection";
import JoinSection from "./JoinSection";
import ConnectSection from "./ConnectSection";
import TextBlock from "./blocks/TextBlock";
import StatsBand from "./blocks/StatsBand";
import ServiceTabs from "./blocks/ServiceTabs";
import IconCards from "./blocks/IconCards";
import IconGrid from "./blocks/IconGrid";
import MediaRows from "./blocks/MediaRows";
import CardSlider from "./blocks/CardSlider";
import CardGrid from "./blocks/CardGrid";
import FaqBlock from "./blocks/FaqBlock";
import Gallery from "./blocks/Gallery";
import Profiles from "./blocks/Profiles";
import VideoBlock from "./blocks/VideoBlock";
import ContactForm from "./blocks/ContactForm";
import CtaBanner from "./blocks/CtaBanner";

// Page sections built from the shared components in ./blocks (one per block type).
const SECTION_BLOCKS = {
  textBlock: TextBlock,
  stats: StatsBand,
  serviceTabs: ServiceTabs,
  iconCards: IconCards,
  iconGrid: IconGrid,
  mediaRows: MediaRows,
  cardSlider: CardSlider,
  cardGrid: CardGrid,
  faq: FaqBlock,
  gallery: Gallery,
  profiles: Profiles,
  video: VideoBlock,
  contactForm: ContactForm,
  ctaBanner: CtaBanner,
};

// Blocks that span the full page width (or manage their own container) instead of sitting in the content column.
const FULL_WIDTH = new Set(["carousel", "stories", "solutions", "insights", "people", "investor", "join", "connect", ...Object.keys(SECTION_BLOCKS)]);

// Renders text with **double asterisks** around words as bold.
function withBold(text = "") {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}

export default function PageRenderer({ page }) {
  const { banner, blocks = [] } = page;
  const crumbs = banner?.crumbs || [];
  const showBanner = Boolean(banner && (banner.image || banner.title));

  // Group consecutive regular blocks into one content column; full-width blocks stand alone.
  const sections = [];
  for (const b of blocks) {
    if (FULL_WIDTH.has(b.type)) {
      sections.push({ full: true, block: b });
    } else if (sections.length && !sections[sections.length - 1].full) {
      sections[sections.length - 1].blocks.push(b);
    } else {
      sections.push({ full: false, blocks: [b] });
    }
  }

  function DocIcon() {
    return (
      <svg className="doc-icon" width="14" height="18" viewBox="0 0 14 18" aria-hidden="true">
        <path d="M1 1h8l4 4v12H1z" fill="#e6e6e6" stroke="#bdbdbd" />
        <path d="M9 1v4h4" fill="none" stroke="#bdbdbd" />
      </svg>
    );
  }

  function CardIcon() {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="19" fill="#fff" stroke="#e30613" strokeWidth="1" />
        <circle cx="20" cy="15" r="4" fill="none" stroke="#e30613" strokeWidth="1.2" />
        <path d="M12 29c1.5-4 4.5-6 8-6s6.5 2 8 6" fill="none" stroke="#e30613" strokeWidth="1.2" />
      </svg>
    );
  }

  function renderBlock(block) {
    const Section = SECTION_BLOCKS[block.type];
    if (Section) return <Section block={block} />;
    switch (block.type) {
      case "heading": {
        const Tag = block.level === 3 ? "h3" : "h2";
        return <Tag className={`heading${block.align === "center" ? " center" : ""}`}>{block.text}</Tag>;
      }
      case "paragraph":
        return <p className="para">{block.text}</p>;
      case "image":
        return (
          <div className="img-wrap">
            <img src={block.src} alt="" style={{ height: block.height || 80 }} />
          </div>
        );
      case "documents":
        return (
          <ul className="docs">
            {block.items.map((d, i) => (
              <li key={i}>
                <span className="doc-title">{DocIcon()}{d.title}</span>
                {d.href ? <a href={d.href} className="view" target="_blank" rel="noopener noreferrer">View</a> : null}
              </li>
            ))}
          </ul>
        );
      case "cards":
        return (
          <div className="cards">
            {block.items.map((c, i) => (
              <div key={i} className="card">
                <div className="card-head">
                  {CardIcon()}
                  <h4>{c.title}</h4>
                </div>
                <p>{c.text}</p>
              </div>
            ))}
          </div>
        );
      case "carousel":
        return <HeroCarousel slides={block.slides} interval={block.interval} />;
      case "stories":
        return <StoriesSection block={block} />;
      case "solutions":
        return <SolutionsSection block={block} />;
      case "insights":
        return <InsightsSection block={block} />;
      case "people":
        return <PeopleSection block={block} />;
      case "investor":
        return <InvestorSection block={block} />;
      case "join":
        return <JoinSection block={block} />;
      case "connect":
        return <ConnectSection block={block} />;
      case "intro":
        return (
          <div className="intro">
            <h2 className="intro-heading">
              {block.headingAccent ? <span className="accent">{block.headingAccent}</span> : null}
              {block.headingAccent && block.heading ? " " : null}
              {block.heading}
            </h2>
            {block.text ? (
              <div className="intro-body">
                <p>{withBold(block.text)}</p>
              </div>
            ) : null}
          </div>
        );
      case "logoCards":
        return (
          <div className="logo-cards">
            {(block.items || []).map((it, i) => {
              const external = /^https?:\/\//i.test(it.linkHref || "");
              return (
                <div
                  key={i}
                  className="logo-card"
                  style={block.background ? { backgroundImage: `url("${block.background}")` } : undefined}
                >
                  {it.logo ? <img className="logo-card-logo" src={it.logo} alt={it.logoAlt || ""} /> : null}
                  {it.text ? <p>{withBold(it.text)}</p> : null}
                  {it.linkLabel && it.linkHref ? (
                    <a
                      className="logo-card-link"
                      href={it.linkHref}
                      aria-label={it.logoAlt ? `${it.linkLabel}: ${it.logoAlt}` : undefined}
                      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    >
                      {it.linkLabel}
                    </a>
                  ) : null}
                </div>
              );
            })}
          </div>
        );
      case "feature": {
        const external = /^https?:\/\//i.test(block.linkHref || "");
        return (
          <div className={`feature${block.imageSide === "right" ? " image-right" : ""}`}>
            <div className="feature-media">
              {block.image ? (
                <img src={block.image} alt={block.imageAlt || ""} style={{ width: block.imageWidth || 120 }} />
              ) : null}
            </div>
            <div className="feature-body">
              <p>{withBold(block.text)}</p>
              {block.linkLabel && block.linkHref ? (
                <a className="feature-link" href={block.linkHref} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  {block.linkLabel}
                </a>
              ) : null}
            </div>
          </div>
        );
      }
      default:
        return null;
    }
  }

  return (
    <div className="page">
      {showBanner && (
        <section
          className="banner"
          style={{
            backgroundImage: `linear-gradient(90deg, rgba(10, 10, 10, 0.38), rgba(10, 10, 10, 0.08) 60%), url("${banner.image}")`,
          }}
        >
          <div className="banner-inner">
            <h1>{banner.title}</h1>
            {crumbs.length ? (
              <nav aria-label="Breadcrumb">
                <ol className="crumbs">
                  {crumbs.map((c, i) => {
                    const lastCrumb = i === crumbs.length - 1;
                    return (
                      <li key={i}>
                        {i > 0 && (
                          <svg className="chev" viewBox="0 0 8 14" aria-hidden="true">
                            <path d="M1 1l6 6-6 6" />
                          </svg>
                        )}
                        {!lastCrumb && c.href && c.href !== "#" ? (
                          <a href={c.href}>{c.label}</a>
                        ) : (
                          <span aria-current={lastCrumb ? "page" : undefined}>{c.label}</span>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </nav>
            ) : null}
          </div>
        </section>
      )}

      {sections.map((s, i) =>
        s.full ? (
          <Fragment key={i}>{renderBlock(s.block)}</Fragment>
        ) : (
          <div key={i} className="content">
            {s.blocks.map((b, j) => (
              <Fragment key={j}>{renderBlock(b)}</Fragment>
            ))}
          </div>
        )
      )}

      <style jsx global>{`
        .page {
          font-family: "Georama", Arial, Helvetica, sans-serif;
          font-stretch: semi-expanded;
          color: #333;
          font-size: 0.9375rem;
          line-height: 1.6;
          background: #fff;
        }
        .page a { color: inherit; text-decoration: none; }
        .page a:hover { text-decoration: underline; }

        /* Shared content width for the section blocks: 1170px of content (1200px for wide ones). */
        .page .blk-wrap {
          box-sizing: border-box;
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 15px;
        }
        .page .blk-wrap.wide { max-width: 1230px; }

        /* Page banner, as on the live inner pages: a 510px photo with the title and breadcrumb on the left. */
        .page .banner {
          box-sizing: border-box;
          min-height: 31.875rem;
          display: flex;
          align-items: center;
          color: #fff;
          background-color: #202020;
          background-size: cover;
          background-position: center;
          padding: 5.3rem 0 2.5rem;
        }
        .page .banner-inner {
          box-sizing: border-box;
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 15px;
        }
        .page .banner h1 {
          margin: 0;
          font-size: 1.75rem;
          font-weight: 600;
          line-height: 2.15;
          color: #fff;
          text-shadow: 0 1px 12px rgba(0, 0, 0, 0.25);
        }
        .page .crumbs {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          margin: 0;
          padding: 0;
          list-style: none;
          font-size: 0.875rem;
          line-height: 1.7;
          text-shadow: 0 1px 8px rgba(0, 0, 0, 0.3);
        }
        .page .crumbs li { display: flex; align-items: center; }
        .page .crumbs a { color: #fff; }
        .page .chev {
          width: 0.45rem;
          height: 0.8rem;
          margin: 0 0.6rem 0 0.55rem;
          fill: none;
          stroke: #fff;
          stroke-width: 1.3;
        }

        .page .content {
          box-sizing: border-box;
          max-width: 1200px;
          margin: 0 auto;
          padding: 2.5rem 20px 4rem;
        }
        .page .heading { font-weight: 600; color: #111; margin: 2rem 0 1.5rem; font-size: 2rem; }
        .page .heading.center { text-align: center; margin: 0 0 2rem; }
        .page .content > .heading:first-child { margin-top: 0; }
        .page h3.heading { font-size: 1.75rem; }
        .page .para { text-align: justify; margin: 0 0 1.25rem; font-weight: 400; }
        .page .img-wrap { text-align: center; margin: 1rem 0 2.5rem; }
        .page .img-wrap img { width: auto; }

        .page .docs { display: flex; flex-direction: column; gap: 0.5rem; list-style: none; margin: 0; padding: 0; }
        .page .docs li {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
          padding: 0.75rem 1rem;
          background: #f7f7f7;
          border-radius: 4px;
        }
        .page .doc-title { display: flex; align-items: center; gap: 0.75rem; font-family: Arial, Helvetica, sans-serif; font-size: 0.75rem; color: #333; }
        .page .doc-icon { flex-shrink: 0; }
        .page .view {
          flex-shrink: 0;
          padding: 0.4rem 1rem;
          font-size: 0.75rem;
          font-weight: 500;
          color: #fff;
          background: #d7262e;
          border-radius: 3px;
        }
        .page .view:hover { background: #b81e25; text-decoration: none; }

        .page .cards {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.25rem;
          text-align: left;
          margin-top: 1rem;
        }
        .page .card { border: 1px solid #999; padding: 1.5rem; min-height: 18rem; }
        .page .card-head { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.75rem; }
        .page .card h4 { font-size: 1.125rem; font-weight: 600; color: #111; margin: 0; }
        .page .card p { margin: 0; font-size: 0.9375rem; line-height: 1.55; }

        .page .feature {
          display: grid;
          grid-template-columns: 3fr 7fr;
          align-items: center;
          margin: 0 0 4rem;
        }
        .page .feature:last-child { margin-bottom: 0; }
        .page .feature.image-right { grid-template-columns: 7fr 3fr; }
        .page .feature-media { display: flex; justify-content: center; padding: 0 1.5rem; }
        .page .feature-media img { max-width: 100%; height: auto; }
        .page .feature-body {
          padding: 0.25rem 0 0.25rem 2.75rem;
          border-left: 2px solid #808080;
        }
        .page .feature.image-right .feature-media { order: 2; }
        .page .feature.image-right .feature-body {
          padding: 0.25rem 2.75rem 0.25rem 0;
          border-left: 0;
          border-right: 2px solid #808080;
        }
        .page .feature-body p {
          margin: 0;
          font-size: 0.875rem;
          line-height: 1.6;
          color: #555;
          text-align: justify;
        }
        .page .feature-body strong { font-weight: 600; color: #333; }
        .page .feature-link {
          display: inline-block;
          margin-top: 1rem;
          font-size: 0.9375rem;
          color: #d7262e;
        }

        .page .intro {
          display: grid;
          grid-template-columns: 34.333% 65.667%;
          align-items: start;
          margin: 0 0 4rem;
        }
        .page .intro:last-child { margin-bottom: 0; }
        .page .intro-heading {
          margin: 0;
          padding: 0.25rem 1.5rem 0 1.25rem;
          font-size: 1.25rem;
          font-weight: 400;
          line-height: 1.25;
          color: #231f20;
        }
        .page .intro-heading .accent { color: #d7262e; }
        .page .intro-body {
          padding: 0.25rem 0 0.25rem 1.5rem;
          border-left: 2px solid #7a7979;
        }
        .page .intro-body p {
          margin: 0;
          font-size: 0.875rem;
          line-height: 1.6;
          color: #555;
          text-align: justify;
        }

        .page .logo-cards {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.75rem;
          margin: 0 0 4rem;
        }
        .page .logo-cards:last-child { margin-bottom: 0; }
        .page .logo-card {
          box-sizing: border-box;
          padding: 1.4rem 3.75rem 1.9rem 1.9rem;
          background-color: #fff;
          background-position: center;
          background-repeat: no-repeat;
          background-size: cover;
          border: 1px solid #c7c7c7;
        }
        .page .logo-card-logo { display: block; max-width: 100%; height: auto; }
        .page .logo-card p {
          margin: 1.4rem 0 0;
          font-size: 0.875rem;
          line-height: 1.6;
          color: #444;
          text-align: justify;
        }
        .page .logo-card-link {
          display: inline-block;
          margin-top: 1.25rem;
          font-size: 0.9375rem;
          color: #d7262e;
        }

        @media (max-width: 900px) {
          .page .cards { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 800px) {
          .page .intro { grid-template-columns: 1fr; gap: 1rem; margin-bottom: 2.5rem; }
          .page .intro-heading { padding: 0; font-size: 1.25rem; }
          .page .intro-body { padding: 1rem 0 0; border-left: 0; border-top: 2px solid #7a7979; }
          .page .intro-body p { text-align: left; }
          .page .logo-cards { grid-template-columns: 1fr; margin-bottom: 2.5rem; }
          .page .logo-card { padding: 1.25rem 1.25rem 1.5rem; }
          .page .logo-card p { text-align: left; }
        }
        @media (max-width: 560px) {
          .page .intro-heading { font-size: 1.125rem; }
        }
        @media (max-width: 700px) {
          .page .feature,
          .page .feature.image-right { grid-template-columns: 1fr; gap: 1.5rem; margin-bottom: 3rem; }
          .page .feature.image-right .feature-media { order: 0; }
          .page .feature-body,
          .page .feature.image-right .feature-body { padding: 1.5rem 0 0; border: 0; border-top: 2px solid #808080; }
          .page .feature-body p { text-align: left; }
        }
        @media (max-width: 1200px) {
          .page .banner { min-height: 0; padding: 5.6rem 0; }
          .page .banner h1 { font-size: 1.875rem; line-height: 1.4; }
        }
        @media (max-width: 800px) {
          .page .banner { padding: 3.5rem 0; }
          .page .banner h1 { font-size: 1.5rem; }
        }
        @media (max-width: 560px) {
          .page .cards { grid-template-columns: 1fr; }
          .page .heading { font-size: 1.5rem; }
        }
      `}</style>
    </div>
  );
}
