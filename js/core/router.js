/**
 * MEDGUARD 360 — SPA Hash Router & Bootstrap
 * Keeps window.MedGuardState alive in memory across ALL 15 modules + landing page.
 */
(function (global) {
  "use strict";

  const UI = global.MedGuardUI;
  const Shell = global.MedGuardShell;
  const Events = global.MedGuardEvents;

  function parseRoute() {
    const raw = (global.location.hash || "#/").replace(/^#/, "");
    const clean = raw.split("?")[0] || "/";
    if (clean === "" || clean === "/") return "/";
    return clean.startsWith("/") ? clean : `/${clean}`;
  }

  function renderCurrentRoute(scrollTop) {
    const root = document.getElementById("app-root");
    if (!root) return;

    const route = parseRoute();
    const pages = global.MedGuardPages || {};
    const pageDef = pages[route] || pages["/"];

    UI.destroyPageCharts();
    const pageHtml = pageDef.render();
    root.innerHTML = pageDef.useShell ? Shell.wrapWithShell(route, pageHtml) : pageHtml;

    UI.refreshIcons();
    if (pageDef.useShell) Shell.bindShellEvents(() => renderCurrentRoute(false));
    if (typeof pageDef.bind === "function") pageDef.bind();
    if (scrollTop) global.scrollTo(0, 0);
  }

  const MedGuardRouter = {
    getCurrentRoute: parseRoute,
    navigate(route) {
      global.location.hash = `#${route}`;
    },
    rerender() {
      renderCurrentRoute(false);
    },
  };

  global.MedGuardRouter = MedGuardRouter;

  function boot() {
    // Re-render live view automatically whenever shared in-memory state updates
    Events.on("state:changed", () => renderCurrentRoute(false));

    // Handle hash route switches without reloading page (preserves in-memory state)
    global.addEventListener("hashchange", () => {
      Shell.closeOverlays();
      UI.closeModal();
      renderCurrentRoute(true);
    });

    if (!global.location.hash) {
      global.history.replaceState(null, "", "#/");
    }
    renderCurrentRoute(true);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(window);
