// Live's page-load cover (mahindralogistics.com): a white screen with the animated logo mark,
// faded out over 1s once the page is ready (jQuery fadeOut(1000) on document ready there).
// Every link on this site is a full page load, as on live, so the cover shows on every page change.
// It also comes up the moment an internal link is clicked, so the wait for the next page isn't a
// frozen screen.
//
// "Ready" here means the HTML has arrived AND the page's scripts have started (PreloaderReady): the
// components' styles are added by those scripts, so fading any earlier would show an unstyled page.
//
// Plain script rather than React state: it has to run while the HTML is still arriving, before the
// page's JavaScript has loaded.
const SCRIPT = `(function () {
  var el = document.getElementById("site-preloader");
  if (!el) return;
  var failsafe, domReady = false, appReady = false;
  // wait until the cover has been drawn once, or a fast page would skip the fade and never show it
  function hide() {
    clearTimeout(failsafe);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { el.classList.add("is-out"); });
    });
  }
  function hideWhenReady() { if (domReady && appReady) hide(); }
  // never leave the cover up for long: the page's scripts failed, the navigation was stopped, a file
  // downloaded instead of a page
  function armFailsafe(ms) { clearTimeout(failsafe); failsafe = setTimeout(hide, ms); }
  function show() { el.classList.remove("is-out"); armFailsafe(12000); }
  armFailsafe(10000);
  window.__preloaderReady = function () { appReady = true; hideWhenReady(); };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { domReady = true; hideWhenReady(); });
  } else {
    domReady = true;
  }
  // coming back with the browser's Back button can restore this page with the cover still up
  window.addEventListener("pageshow", function (e) { if (e.persisted) hide(); });
  // on window, so it runs after the page's own click handlers and can see a cancelled click
  window.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || a.hasAttribute("download") || (a.target && a.target !== "_self")) return;
    var u;
    try { u = new URL(a.href, location.href); } catch (err) { return; }
    // other sites, mailto:/tel:, and links within this page (#…) don't load a new page here
    if (u.origin !== location.origin) return;
    if (u.pathname === location.pathname && u.search === location.search) return;
    show();
  });
})();`;

const CSS = `
.site-preloader {
  position: fixed;
  inset: 0;
  z-index: 9999999;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
}
.site-preloader img {
  display: block;
  width: 15.625rem;
  max-width: 70vw;
  height: auto;
}
.site-preloader.is-out {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 1s cubic-bezier(0.37, 0, 0.63, 1), visibility 0s linear 1s;
}
/* without JavaScript nothing would take the cover away, so it never appears */
html:not(.js) .site-preloader { display: none; }
@media (prefers-reduced-motion: reduce) {
  .site-preloader.is-out { transition: none; }
}
`;

// Place PreloaderReady (components/PreloaderReady.jsx) at the end of the same layout.
export default function Preloader({ image }) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      {/* the script below changes this element's class before React starts */}
      <div id="site-preloader" className="site-preloader" aria-hidden="true" suppressHydrationWarning>
        <img src={image || "/mahindra-loader.gif"} alt="" width="200" height="143" fetchPriority="high" />
      </div>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
    </>
  );
}
