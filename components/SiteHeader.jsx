"use client";

import { useEffect, useState } from "react";

export default function SiteHeader({ nav, logoTop, logoScrolled }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`header${scrolled ? " is-scrolled" : ""}`}>
      <div className="header-inner">
        <a href="/" className="logo" aria-label="Home">
          <img
            className="logo-top"
            src={logoTop}
            alt="Mahindra Logistics logo"
          />
          <img
            className="logo-scrolled"
            src={logoScrolled}
            alt="Mahindra Logistics logo"
          />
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
        <nav id="site-nav" className={`nav${open ? " open" : ""}`}>
          {nav.map((item) => (
            <a key={item.label} href={item.href} onClick={() => setOpen(false)}>{item.label}</a>
          ))}
        </nav>
      </div>

      <style jsx>{`
        .header-inner {
          box-sizing: border-box;
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          padding-left: 20px;
          padding-right: 20px;
        }
        a { color: inherit; text-decoration: none; }
        a:hover { text-decoration: underline; }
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
          min-height: 47px;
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
        .nav {
          display: flex;
          flex-wrap: wrap;
          justify-content: flex-end;
          flex: 1;
          gap: 8px 0;
          font-family: "Georama", Arial, Helvetica, sans-serif;
          font-stretch: semi-expanded;
          font-size: 0.75rem;
          font-weight: 300;
          line-height: 30px;
          color: #FFFFFFB3;
          margin-right: 40px;
        }
        .nav a { color: #FFFFFFB3; padding: 0 12px; }
        .nav a:hover { color: #fff; text-decoration: none; }

        .menu-btn { display: none; }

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
            flex-direction: column;
            justify-content: flex-start;
            gap: 0;
            margin-right: 0;
            font-size: 0.875rem;
            line-height: 1.4;
          }
          .nav.open { display: flex; }
          .nav a {
            padding: 12px 4px;
            border-top: 1px solid rgba(255, 255, 255, 0.08);
          }
        }
      `}</style>
    </header>
  );
}
