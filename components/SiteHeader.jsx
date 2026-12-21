"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const DESKTOP = "(min-width: 1001px)";
const hasKids = (item) => Array.isArray(item.children) && item.children.length > 0;
const isLink = (href) => Boolean(href) && href !== "#";
const matches = (query) => typeof window !== "undefined" && window.matchMedia(query).matches;
// Desktop with a mouse: menus open on hover. Touch screens open them with a first tap instead.
const canHover = () => matches(`(hover: hover) and ${DESKTOP}`);

const cleanPath = (p) => (p || "/").replace(/\/+$/, "").toLowerCase() || "/";
// The page a menu link points at (path and #tab); null for links to other sites.
function linkTarget(href) {
  if (!isLink(href)) return null;
  try {
    const u = new URL(href, "http://site.local");
    return u.origin === "http://site.local" ? { path: cleanPath(u.pathname), hash: u.hash } : null;
  } catch {
    return null;
  }
}

export default function SiteHeader({ nav, logoTop, logoScrolled }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [openTop, setOpenTop] = useState(null);
  const [openSub, setOpenSub] = useState(null);
  const navRef = useRef(null);
  const here = cleanPath(usePathname());
  const [hash, setHash] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Tab links (/b2b-express#air-express) count as the current page only while their tab is in the address.
  useEffect(() => {
    const onHash = () => setHash(window.location.hash);
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [here]);

  // Current page, as on live (current-menu-item): the link's own page, or a page below it (/blogs/…).
  function isCurrent(item) {
    const t = linkTarget(item.href);
    if (!t) return false;
    if (t.hash) return t.path === here && t.hash === hash;
    return t.path === here || (t.path !== "/" && here.startsWith(`${t.path}/`));
  }
  // Highlighted in the menu: the current page and every menu above it (live's current-menu-ancestor).
  const isActive = (item) => isCurrent(item) || (hasKids(item) && item.children.some(isActive));
  const ariaCurrent = (item) => {
    const t = linkTarget(item.href);
    return t && t.path === here && (!t.hash || t.hash === hash) ? "page" : undefined;
  };

  // Close an open desktop dropdown when the user taps or clicks elsewhere on the page.
  useEffect(() => {
    if (openTop === null) return;
    const onDown = (e) => {
      if (matches(DESKTOP) && navRef.current && !navRef.current.contains(e.target)) closeAll();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [openTop]);

  function closeAll() {
    setOpenTop(null);
    setOpenSub(null);
  }
  // A mouse click on a desktop menu that hover already opened keeps it open;
  // a tap, or Enter / Space from the keyboard (detail 0), toggles it.
  function toggleTop(i, e) {
    setOpenSub(null);
    if (e?.detail > 0 && canHover()) setOpenTop(i);
    else setOpenTop((cur) => (cur === i ? null : i));
  }
  function toggleSub(j, e) {
    if (e?.detail > 0 && canHover()) setOpenSub(j);
    else setOpenSub((cur) => (cur === j ? null : j));
  }
  function navigate() {
    setOpen(false);
    closeAll();
  }

  // Keyboard users: a dropdown opens when focus reaches its entry and closes when focus leaves it.
  const focusOpen = (fn) => (e) => {
    if (matches(DESKTOP) && e.target.matches(":focus-visible")) fn();
  };
  const blurClose = (fn) => (e) => {
    if (matches(DESKTOP) && !e.currentTarget.contains(e.relatedTarget)) fn();
  };

  // The label of a menu entry: a link when it has a page, otherwise a button that opens its sub-menu.
  // (Written inside the component so the scoped styles below apply to it.)
  function renderLabel(item, className, isOpen, onToggle) {
    const kids = hasKids(item);
    if (isLink(item.href)) {
      return (
        <a
          className={className}
          href={item.href}
          aria-current={ariaCurrent(item)}
          aria-expanded={kids ? isOpen : undefined}
          onClick={(e) => {
            // On a touch screen the first tap shows the sub-menu, the second follows the link.
            if (kids && !isOpen && matches(DESKTOP) && !canHover()) {
              e.preventDefault();
              onToggle(e);
              return;
            }
            navigate();
          }}
        >
          {item.label}
        </a>
      );
    }
    return (
      <button type="button" className={className} aria-expanded={kids ? isOpen : undefined} onClick={onToggle}>
        {item.label}
      </button>
    );
  }

  // Chevron that opens a sub-menu in the phone menu, beside an entry that is also a link.
  function renderExpand(item, isOpen, onToggle) {
    if (!hasKids(item) || !isLink(item.href)) return null;
    return (
      <button type="button" className="expand" aria-expanded={isOpen} aria-label={`${isOpen ? "Hide" : "Show"} ${item.label} pages`} onClick={onToggle}>
        <span aria-hidden="true" />
      </button>
    );
  }

  function onKeyDown(e) {
    if (e.key !== "Escape" || openTop === null) return;
    const top = navRef.current?.querySelectorAll(".top-link")[openTop];
    closeAll();
    top?.focus();
  }

  return (
    <header className={`header${scrolled ? " is-scrolled" : ""}`}>
      <div className="header-inner">
        <a href="/" className="logo" aria-label="Home">
          <img className="logo-top" src={logoTop} alt="Mahindra Logistics logo" />
          <img className="logo-scrolled" src={logoScrolled} alt="Mahindra Logistics logo" />
        </a>
        <button
          type="button"
          className={`menu-btn${open ? " is-open" : ""}`}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
          <span />
        </button>
        <nav id="site-nav" ref={navRef} aria-label="Main" className={`nav${open ? " open" : ""}`} onKeyDown={onKeyDown}>
          <ul className="menu">
            {nav.map((item, i) => {
              const topOpen = openTop === i;
              return (
                <li
                  key={item.label}
                  className={`top${topOpen ? " is-open" : ""}${isActive(item) ? " is-current" : ""}`}
                  onMouseEnter={() => {
                    if (!canHover()) return;
                    setOpenTop(i);
                    setOpenSub(null);
                  }}
                  onMouseLeave={() => canHover() && closeAll()}
                  onFocus={focusOpen(() => {
                    if (openTop === i) return;
                    setOpenTop(i);
                    setOpenSub(null);
                  })}
                  onBlur={blurClose(() => openTop === i && closeAll())}
                >
                  <div className="row">
                    {renderLabel(item, "top-link", topOpen, (e) => toggleTop(i, e))}
                    {renderExpand(item, topOpen, (e) => toggleTop(i, e))}
                  </div>
                  {hasKids(item) && (
                    <ul className="sub">
                      {item.children.map((child, j) => {
                        const subOpen = topOpen && openSub === j;
                        return (
                          <li
                            key={child.label}
                            className={`sub-item${subOpen ? " is-open" : ""}${hasKids(child) ? " has-kids" : ""}${isActive(child) ? " is-current" : ""}`}
                            onMouseEnter={() => canHover() && setOpenSub(j)}
                            onMouseLeave={() => canHover() && setOpenSub(null)}
                            onFocus={focusOpen(() => setOpenSub(hasKids(child) ? j : null))}
                            onBlur={blurClose(() => openSub === j && setOpenSub(null))}
                          >
                            <div className="row">
                              {renderLabel(child, "sub-link", subOpen, (e) => toggleSub(j, e))}
                              {renderExpand(child, subOpen, (e) => toggleSub(j, e))}
                            </div>
                            {hasKids(child) && (
                              <ul className="sub sub-2">
                                {child.children.map((leaf) => (
                                  <li key={leaf.label} className={`sub-item${isCurrent(leaf) ? " is-current" : ""}`}>
                                    <a className="sub-link" href={leaf.href || "#"} aria-current={ariaCurrent(leaf)} onClick={navigate}>{leaf.label}</a>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <style jsx>{`
        .header-inner {
          box-sizing: border-box;
          width: 100%;
          margin: 0 auto;
          padding-left: 20px;
          padding-right: 20px;
        }
        a { color: inherit; text-decoration: none; }
        /* ---------- Header ---------- */
        .header {
          background: #222120;
          color: #fff;
          position: sticky;
          top: 0;
          z-index: 20;
        }
        .header-inner {
          display: flex;
          align-items: center;
          gap: 40px;
          min-height: 45px;
        }
        .logo {
          display: flex;
          align-items: center;
          position: absolute;
          top: 0;
          left: 0;
          z-index: 1;
        }
        .logo img {
          width: auto;
        }
        .logo-top {
          display: block;
          height: 130px;
        }
        .logo-scrolled {
          display: none;
          height: 2.7rem;
        }
        .header.is-scrolled .logo { position: absolute; top: 0; left: 53px; }
        .header.is-scrolled .logo-top { display: none; }
        .header.is-scrolled .logo-scrolled { display: block; }

        /* ---------- Menu (desktop) ---------- */
        .nav {
          display: flex;
          justify-content: flex-end;
          flex: 1;
          align-self: stretch;
          /* Same place as the live site: the menu ends about 10% of the window + 80px from the right
             (220px at 1401px wide), but moves right on narrower windows so it never runs into the logo. */
          margin-right: clamp(0px, calc(100vw - 1163px), calc(10vw + 60px));
          font-family: "Georama", Arial, Helvetica, sans-serif;
          font-stretch: semi-expanded;
          font-size: 0.75rem;
          font-weight: 400;
          line-height: 2.5;
        }
        .menu,
        .sub {
          list-style: none;
          margin: 0;
          padding: 0;
        }
        .menu {
          display: flex;
          flex-wrap: wrap;
          justify-content: flex-end;
        }
        .top {
          position: relative;
          display: flex;
          align-items: center;
        }
        .row {
          display: flex;
          align-items: center;
        }
        /* Links and buttons come from renderLabel / renderExpand, outside this JSX tree,
           so they are styled through :global() under the scoped .nav. */
        .nav :global(.top-link),
        .nav :global(.sub-link) {
          display: block;
          box-sizing: border-box;
          margin: 0;
          border: 0;
          background: none;
          font: inherit;
          color: rgba(255, 255, 255, 0.7);
          text-align: left;
          cursor: pointer;
          transition: color 0.2s ease, background-color 0.2s ease;
        }
        .nav :global(.top-link) {
          padding: 0 1.125rem;
          text-decoration: underline;
          text-decoration-color: transparent;
          text-decoration-thickness: 1px;
          text-underline-offset: 4px;
        }
        .nav :global(.top-link:hover),
        .top.is-open > .row :global(.top-link) {
          color: #fff;
          text-decoration-color: #ccc;
        }
        /* The menu holding the current page (live: current-menu-ancestor / current-menu-item). */
        .top.is-current > .row :global(.top-link) {
          color: #fff;
        }
        .nav :global(.top-link:focus-visible),
        .nav :global(.sub-link:focus-visible),
        .nav :global(.expand:focus-visible) {
          outline: 2px solid #fff;
          outline-offset: -2px;
        }
        .nav :global(.expand) {
          display: none;
        }

        /* Dropdown panels */
        .sub {
          position: absolute;
          top: 100%;
          left: 0;
          z-index: 30;
          min-width: 210px;
          background: #231f20;
          white-space: nowrap;
          visibility: hidden;
          opacity: 0;
          transform: translateY(6px);
          transition: opacity 0.2s ease, transform 0.2s ease, visibility 0s linear 0.2s;
        }
        .top.is-open > .sub,
        .sub-item.is-open > .sub-2 {
          visibility: visible;
          opacity: 1;
          transform: none;
          transition: opacity 0.2s ease, transform 0.2s ease, visibility 0s;
        }
        /* The last two menus open leftwards so they stay on screen. */
        .top:nth-last-child(-n + 2) > .sub {
          left: auto;
          right: 0;
        }
        .sub-item {
          position: relative;
        }
        /* Rows as on the live site: 30px line + 4px above and below = 38px, text 18px in from each side,
           so the dropdown text lines up under the menu label. */
        .nav :global(.sub-link) {
          width: 100%;
          padding: 0.25rem 1.125rem;
          line-height: 1.875rem;
          text-decoration: none;
        }
        .sub-item:hover > .row :global(.sub-link),
        .sub-item.is-open > .row :global(.sub-link),
        .nav :global(.sub-link:hover) {
          background: #2c2c2c;
          color: #fff;
        }
        /* The current page in a dropdown, as on live: bold white on the hover grey. */
        .sub-item.is-current > .row :global(.sub-link),
        .sub-item.is-current > :global(.sub-link) {
          background: #2c2c2c;
          color: #fff;
          font-weight: 700;
        }
        .sub-2 {
          top: 0;
          left: 100%;
          transform: translateX(-6px);
        }

        .menu-btn { display: none; }

        /* Narrow desktop windows: tighter spacing so the menu fits beside the logo. */
        @media (min-width: 1001px) and (max-width: 1200px) {
          .nav :global(.top-link) { padding: 0 0.625rem; }
        }

        @media (prefers-reduced-motion: reduce) {
          .sub,
          .sub-2,
          .top.is-open > .sub,
          .sub-item.is-open > .sub-2 {
            transform: none;
            transition: none;
          }
        }

        /* ---------- Phone and tablet menu ---------- */
        @media (max-width: 1000px) {
          .header-inner { flex-wrap: wrap; padding: 14px 20px; gap: 14px; min-height: 0; }
          .header .logo,
          .header.is-scrolled .logo {
            position: static;
            top: auto;
            left: auto;
          }
          .logo-top { display: none; }
          .logo-scrolled { display: block; height: 3rem; }
          .header.is-scrolled .logo-scrolled { height: 2.5rem; }
          .menu-btn {
            display: flex;
            flex-direction: column;
            justify-content: center;
            gap: 5px;
            margin-left: auto;
            width: 44px;
            height: 44px;
            padding: 0 10px;
            background: transparent;
            border: 1px solid rgba(255, 255, 255, 0.35);
            border-radius: 4px;
            cursor: pointer;
          }
          .menu-btn span {
            display: block;
            height: 2px;
            background: #fff;
            transition: transform 0.2s ease, opacity 0.2s ease;
          }
          .menu-btn.is-open span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
          .menu-btn.is-open span:nth-child(2) { opacity: 0; }
          .menu-btn.is-open span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }
          .nav {
            display: none;
            flex: 1 1 100%;
            align-self: auto;
            margin-right: 0;
            font-size: 0.875rem;
            line-height: 1.4;
            max-height: calc(100vh - 80px);
            overflow-y: auto;
          }
          .nav.open { display: block; }
          .menu { display: block; }
          .top {
            display: block;
            border-top: 1px solid rgba(255, 255, 255, 0.08);
          }
          .row { justify-content: space-between; }
          .nav :global(.top-link),
          .nav :global(.sub-link) {
            flex: 1;
            padding: 12px 4px;
            text-decoration: none;
          }
          .nav :global(.top-link:hover),
          .top.is-open > .row :global(.top-link) { text-decoration: none; }
          /* Entries with no page of their own open their list themselves; show the same chevron. */
          .nav :global(button.top-link[aria-expanded]),
          .nav :global(button.sub-link[aria-expanded]) {
            display: flex;
            align-items: center;
            justify-content: space-between;
          }
          .nav :global(button.top-link[aria-expanded]::after),
          .nav :global(button.sub-link[aria-expanded]::after) {
            content: "";
            width: 8px;
            height: 8px;
            margin-right: 17px;
            border-right: 1.5px solid currentColor;
            border-bottom: 1.5px solid currentColor;
            transform: translateY(-2px) rotate(45deg);
            transition: transform 0.2s ease;
          }
          .nav :global(button.top-link[aria-expanded="true"]::after),
          .nav :global(button.sub-link[aria-expanded="true"]::after) { transform: translateY(2px) rotate(225deg); }
          .nav :global(.expand) {
            display: grid;
            place-items: center;
            flex: 0 0 44px;
            height: 44px;
            margin: 0;
            padding: 0;
            border: 0;
            background: none;
            color: rgba(255, 255, 255, 0.7);
            cursor: pointer;
          }
          .nav :global(.expand span) {
            width: 8px;
            height: 8px;
            border-right: 1.5px solid currentColor;
            border-bottom: 1.5px solid currentColor;
            transform: translateY(-2px) rotate(45deg);
            transition: transform 0.2s ease;
          }
          .nav :global(.expand[aria-expanded="true"] span) { transform: translateY(2px) rotate(225deg); }
          .sub,
          .sub-2,
          .top:nth-last-child(-n + 2) > .sub {
            position: static;
            display: none;
            min-width: 0;
            padding: 0 0 6px 16px;
            background: none;
            white-space: normal;
            visibility: visible;
            opacity: 1;
            transform: none;
            transition: none;
          }
          .top.is-open > .sub,
          .sub-item.is-open > .sub-2 { display: block; }
          .nav :global(.sub-link) { padding: 10px 4px; line-height: 1.4; }
          .sub-item:hover > .row :global(.sub-link),
          .sub-item.is-open > .row :global(.sub-link),
          .nav :global(.sub-link:hover),
          .sub-item.is-current > .row :global(.sub-link),
          .sub-item.is-current > :global(.sub-link) { background: none; }
          .sub-2 { border-left: 1px solid rgba(255, 255, 255, 0.12); margin-left: 4px; }
        }
      `}</style>
    </header>
  );
}
