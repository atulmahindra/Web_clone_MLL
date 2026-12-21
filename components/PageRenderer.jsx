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
import HoverCarousel from "./blocks/HoverCarousel";
import CardGrid from "./blocks/CardGrid";
import FaqBlock from "./blocks/FaqBlock";
import Gallery from "./blocks/Gallery";
import Profiles from "./blocks/Profiles";
import VideoBlock from "./blocks/VideoBlock";
import ContactForm from "./blocks/ContactForm";
import CtaBanner from "./blocks/CtaBanner";
import Article from "./blocks/Article";
import DocLibrary from "./blocks/DocLibrary";

// Page sections built from the shared components in ./blocks (one per block type).
const SECTION_BLOCKS = {
  textBlock: TextBlock,
  stats: StatsBand,
  serviceTabs: ServiceTabs,
  iconCards: IconCards,
  iconGrid: IconGrid,
  mediaRows: MediaRows,
  cardSlider: CardSlider,
  hoverCarousel: HoverCarousel,
  cardGrid: CardGrid,
  faq: FaqBlock,
  gallery: Gallery,
  profiles: Profiles,
  video: VideoBlock,
  contactForm: ContactForm,
  ctaBanner: CtaBanner,
  article: Article,
  docLibrary: DocLibrary,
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
  // Plain pages (legal pages, newsletter) start with text: keep it clear of the logo that hangs below the header.
  const clearLogo = !showBanner && blocks.length > 0 && !["carousel", "article"].includes(blocks[0].type);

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
      <svg className="doc-icon" width="17" height="22" viewBox="0 0 14 18" aria-hidden="true">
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
        // level 2 = large (36px), 3 = medium (20px), 4 = small (18px)
        const level = Number(block.level) || 2;
        const Tag = level >= 4 ? "h3" : "h2";
        const size = level >= 4 ? " s" : level === 3 ? " m" : "";
        return <Tag className={`heading${size}${block.align === "center" ? " center" : ""}`}>{block.text}</Tag>;
      }
      case "paragraph":
        return <p className="para">{withBold(block.text)}</p>;
      case "image":
        return (
          <div className="img-wrap">
            <img src={block.src} alt={block.alt || ""} style={{ height: block.height || 80 }} />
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
                  {c.icon ? <img src={c.icon} alt="" width="40" height="40" loading="lazy" /> : CardIcon()}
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
          <div
            className={`logo-cards${(block.items || []).length >= 3 ? " three" : ""}`}
            style={{ "--n": Math.min(3, Math.max(1, (block.items || []).length)) }}
          >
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
    <div className={`page${clearLogo ? " clear-logo" : ""}`}>
      {showBanner && (
        <section
          className="banner"
          style={{
            backgroundImage: `linear-gradient(rgba(34, 35, 40, 0.5), rgba(34, 35, 40, 0.5)), url("${banner.image}")`,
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
                          <svg className="chev" viewBox="0 0 14 14" aria-hidden="true">
                            <path d="M5 2.5l4.5 4.5L5 11.5" />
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
          <div key={i} className={`content c-${s.blocks[0].type}`}>
            {s.blocks.map((b, j) => (
              <Fragment key={j}>{renderBlock(b)}</Fragment>
            ))}
          </div>
        )
      )}

      <style jsx global>{`
        .page {
          font-family: "Georama", Arial, Helvetica, sans-serif;
          color: #333;
          font-size: 0.9375rem;
          line-height: 1.6;
          background: #fff;
        }
        .page a { color: inherit; text-decoration: none; }
        .page a:hover { text-decoration: underline; }
        .page.clear-logo { padding-top: 5.5rem; }
        @media (max-width: 1200px) { .page.clear-logo { padding-top: 3rem; } }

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
          font-weight: 700;
          line-height: 2.15;
          color: #fff;
        }
        .page .crumbs {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          margin: 0;
          padding: 0;
          list-style: none;
          font-size: 0.875rem;
          line-height: 1.5rem;
          text-transform: capitalize;
        }
        .page .crumbs li { display: flex; align-items: center; }
        .page .crumbs a { color: #fff; transition: all 0.4s; }
        .page .crumbs a:hover { text-decoration: underline; }
        .page .chev {
          width: 0.875rem;
          height: 0.875rem;
          margin: 0 0.5rem;
          fill: none;
          stroke: #fff;
          stroke-width: 1.2;
        }

        .page .content {
          box-sizing: border-box;
          max-width: 1200px;
          margin: 0 auto;
          padding: 2.5rem 20px 4rem;
        }
        /* Basic blocks, measured on live Our Brand Story and Rights Issue 2025. */
        .page .content.c-heading { padding: 1.25rem 15px 0; }
        .page .heading { margin: 0 0 2.1875rem; font-size: 2.25rem; font-weight: 700; line-height: 1.2222; color: #202020; }
        .page .content > .heading:first-child { margin-top: 1.25rem; }
        .page .heading.m { margin: 0; font-size: 1.25rem; line-height: 1.3333; }
        .page .heading.s { margin: 3.5rem 0 1rem; font-size: 1.125rem; line-height: 1.5556; }
        .page .content > .heading.m:first-child,
        .page .content > .heading.s:first-child { margin-top: 0; }
        .page .heading.center { text-align: center; }
        .page .para {
          box-sizing: border-box;
          max-width: 66.875rem;
          margin: 0 auto 1rem;
          font-size: 0.8125rem;
          font-weight: 400;
          line-height: 1.5;
          text-align: justify;
          color: #464646;
        }
        .page .para strong { color: inherit; }
        .page .img-wrap { margin: 0 0 1.5625rem; line-height: 0; text-align: center; }
        .page .img-wrap img { width: auto; max-width: 100%; }
        .page .heading + .img-wrap { margin-top: 2.5rem; }
        .page .para + .img-wrap { margin-top: 4.6875rem; }

        .page .docs { display: flex; flex-direction: column; gap: 0.9375rem; list-style: none; margin: 0 0 3.125rem; padding: 0; }
        .page .docs li {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
          padding: 0.75rem 1rem;
          background: #f8f8f8;
          border-radius: 0.5rem;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
        }
        .page .doc-title { display: flex; align-items: center; gap: 0.625rem; font-size: 0.8125rem; font-weight: 500; line-height: 1.5; color: #464646; }
        .page .doc-icon { flex-shrink: 0; }
        .page .view {
          flex-shrink: 0;
          padding: 0.3125rem 1.0625rem;
          font-size: 0.875rem;
          line-height: 1.875rem;
          color: #fff;
          background: #e8002f;
          border-radius: 5px;
          transition: background-color 0.3s;
        }
        .page .view:hover { background: #c8022a; text-decoration: none; }

        .page .cards {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 0.875rem;
          margin: 0 0.4375rem 0.75rem;
          text-align: left;
        }
        .page .card { padding: 0.625rem 0.9375rem 1.25rem; border: 1px solid #7a7979; }
        .page .card-head { display: flex; align-items: center; gap: 0.5rem; }
        .page .card-head img,
        .page .card-head svg { flex-shrink: 0; width: 2.5rem; height: 2.5rem; }
        .page .card h4 { margin: 0; font-size: 0.75rem; font-weight: 600; line-height: 1.5; color: #464646; }
        .page .card p { margin: 0; padding: 0 0.625rem; font-size: 0.75rem; line-height: 1.5; color: #464646; }

        /* Home page groups, spaced as on live: the brand rows sit 31px under the banner; the
           "Igniting Excellence" group 70px under the Solutions row; logo cards alone (technology
           page) 36px under the text above them. These use live's 1170px column. */
        .page .content.c-feature { padding: 1.9375rem 15px 1.875rem; }
        .page .content.c-intro { padding: 4.375rem 15px 0.75rem; }
        .page .content.c-logoCards { padding: 2.25rem 15px 3.125rem; }

        /* Brand rows (home), measured on live: a 1200px row split 344 / 856; the picture column
           ends in a 2px grey divider and keeps 30px clear of the text. */
        .page .feature {
          display: grid;
          grid-template-columns: 28.6667% 71.3333%;
          align-items: stretch;
          margin: 0 -15px 3.75rem;
        }
        .page .feature:last-child { margin-bottom: 0; }
        .page .feature.image-right { grid-template-columns: 71.3333% 28.6667%; }
        .page .feature-media {
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 1.875rem;
          padding: 0 2.5rem 0 1.25rem;
          border-right: 2px solid #7a7979;
        }
        .page .feature-media img { display: block; max-width: 100%; height: auto; }
        .page .feature-body { padding: 0 15px; }
        .page .feature.image-right .feature-media {
          order: 2;
          justify-content: flex-start;
          border-right: 0;
          border-left: 2px solid #7a7979;
        }
        .page .feature-body p {
          margin: 0;
          font-size: 0.8125rem;
          line-height: 1.5;
          color: #464646;
          text-align: justify;
        }
        .page .feature-body strong { font-weight: 600; color: inherit; }
        .page .feature-link {
          display: inline-block;
          margin-top: 0.375rem;
          padding: 0.625rem 0;
          font-size: 0.875rem;
          font-weight: 500;
          line-height: 1;
          color: #e8002f;
        }
        .page .feature-link:hover { text-decoration: none; }

        /* "Igniting Excellence With Technology" (home): heading column 412px, then a 2px divider
           and the text, 25px in. */
        .page .intro {
          display: grid;
          grid-template-columns: 34.3333% 65.6667%;
          align-items: start;
          margin: 0 -15px 4.0625rem;
        }
        .page .intro:last-child { margin-bottom: 0; }
        .page .intro-heading {
          margin: 0;
          padding: 0 15px;
          font-size: 1.25rem;
          font-weight: 700;
          line-height: 1.3333;
          color: #202020;
        }
        .page .intro-heading .accent { color: #e8002f; }
        .page .intro-body {
          margin: 0 15px 0 14px;
          padding-left: 1.5625rem;
          border-left: 2px solid #7a7979;
        }
        .page .intro-body p {
          margin: 0;
          font-size: 0.8125rem;
          line-height: 1.5;
          color: #464646;
          text-align: justify;
        }

        /* Logo cards, measured on live (home: 2 across, technology-innovation: 3 across);
           the row runs 10px past the content column on both sides, cards 10px apart. */
        .page .logo-cards {
          display: grid;
          grid-template-columns: repeat(var(--n, 2), minmax(0, 1fr));
          gap: 0.625rem;
          margin: 0 -0.625rem 4rem;
        }
        .page .logo-cards:last-child { margin-bottom: 0; }
        .page .logo-card {
          box-sizing: border-box;
          padding: 1.25rem 0 1.25rem 1.875rem;
          background-color: #fff;
          background-position: 0 0;
          background-repeat: repeat;
          border: 1px solid #c7c7c7;
        }
        .page .logo-card-logo { display: block; max-width: calc(100% - 1.25rem); height: auto; }
        .page .logo-card p {
          margin: 1.25rem 0 0;
          padding-right: 3.75rem;
          font-size: 0.8125rem;
          line-height: 1.5;
          color: #464646;
          text-align: justify;
        }
        .page .logo-cards.three .logo-card p {
          padding-right: 1.3125rem;
        }
        .page .logo-card-link {
          display: inline-block;
          margin-top: 1rem;
          padding: 0.625rem 0;
          font-size: 0.875rem;
          font-weight: 500;
          line-height: 1;
          color: #e8002f;
        }
        .page .logo-card-link:hover { text-decoration: none; }

        @media (max-width: 900px) {
          .page .cards { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 800px) {
          .page .intro { grid-template-columns: 1fr; gap: 1rem; margin: 0 0 2.5rem; }
          .page .intro-heading { padding: 0; font-size: 1.25rem; }
          .page .intro-body { margin: 0; padding: 1rem 0 0; border-left: 0; border-top: 2px solid #7a7979; }
          .page .intro-body p { text-align: left; }
        }
        /* Live keeps the cards side by side down to 768px. */
        @media (max-width: 767px) {
          .page .logo-cards { grid-template-columns: 1fr; margin: 0 0 2.5rem; }
          .page .logo-card { padding: 1.25rem 1.25rem 1.5rem; }
          .page .logo-card p { padding-right: 0; text-align: left; }
        }
        @media (max-width: 560px) {
          .page .intro-heading { font-size: 1.125rem; }
        }
        @media (max-width: 767px) {
          .page .feature,
          .page .feature.image-right { grid-template-columns: 1fr; gap: 1.5rem; margin: 0 0 3rem; }
          .page .feature-media,
          .page .feature.image-right .feature-media { order: 0; justify-content: center; margin: 0; padding: 0; border: 0; }
          .page .feature-body { padding: 1.5rem 0 0; border-top: 2px solid #7a7979; }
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
