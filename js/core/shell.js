/**
 * MEDGUARD 360 — Navigation Config, BrandMark SVG & Persistent App Shell
 */
(function (global) {
  "use strict";

  const { escapeHtml } = global.MedGuardUtils;
  const UI = global.MedGuardUI;
  const State = global.MedGuardState;
  const Notify = global.MedGuardNotify;
  const DEMO_SCENARIOS = global.MedGuardData.DEMO_SCENARIOS;

  const NAV_ITEMS = [
    { id: "dashboard", label: "Overview Dashboard", shortLabel: "Home", route: "/dashboard", icon: "layout-dashboard", group: "Core Safety" },
    { id: "medicine-guardian", label: "Medicine Guardian", shortLabel: "Guardian", route: "/medicine-guardian", icon: "shield-check", group: "Core Safety", priority: "critical" },
    { id: "prescription-scanner", label: "Prescription Scanner", shortLabel: "Scan Rx", route: "/prescription-scanner", icon: "scan-line", group: "Core Safety", priority: "critical" },
    { id: "interaction-checker", label: "Drug Interaction Checker", shortLabel: "Interactions", route: "/interaction-checker", icon: "git-compare-arrows", group: "Core Safety" },
    { id: "health-passport", label: "My Health Passport", shortLabel: "Passport", route: "/health-passport", icon: "file-heart", group: "Health & Schedule", priority: "high" },
    { id: "medicine-schedule", label: "Medicine Schedule", shortLabel: "Schedule", route: "/medicine-schedule", icon: "calendar-clock", group: "Health & Schedule", priority: "high" },
    { id: "generic-medicines", label: "Generic Medicine Finder", shortLabel: "Generics", route: "/generic-medicines", icon: "badge-indian-rupee", group: "Health & Schedule" },
    { id: "pharmacies", label: "Pharmacy Network", shortLabel: "Pharmacies", route: "/pharmacies", icon: "building-2", group: "Ecosystem" },
    { id: "diagnostics", label: "Diagnostic & Lab Connect", shortLabel: "Labs", route: "/diagnostics", icon: "flask-conical", group: "Ecosystem" },
    { id: "chronic-care", label: "ChronicCare", shortLabel: "Chronic", route: "/chronic-care", icon: "activity", group: "Ecosystem" },
    { id: "discharge-care", label: "Hospital & Discharge Care", shortLabel: "Discharge", route: "/discharge-care", icon: "hospital", group: "Ecosystem" },
    { id: "family-health", label: "Family Healthcare", shortLabel: "Family", route: "/family-health", icon: "users", group: "Ecosystem" },
    { id: "emergency-profile", label: "Emergency Health Profile", shortLabel: "Emergency", route: "/emergency-profile", icon: "siren", group: "Insights & System" },
    { id: "analytics", label: "Healthcare Analytics", shortLabel: "Analytics", route: "/analytics", icon: "bar-chart-3", group: "Insights & System" },
    { id: "settings", label: "Settings", shortLabel: "Settings", route: "/settings", icon: "settings", group: "Insights & System" },
  ];

  const NAV_GROUPS = ["Core Safety", "Health & Schedule", "Ecosystem", "Insights & System"];
  const MOBILE_BOTTOM_ROUTES = ["/dashboard", "/prescription-scanner", "/medicine-guardian", "/medicine-schedule"];

  let openMenu = null; // null | "patient" | "scenario" | "notif"
  let mobileDrawerOpen = false;
  let tourActive = false;
  let tourStepIndex = 0;

  const DEMO_TOUR_STEPS = [
    { step: "Step 1 / 5", title: "Unified Dashboard Overview", text: "Every KPI, chart, and schedule reflects Aarav Sharma's single shared profile across clinics.", route: "/dashboard", scenario: "default_ecosystem" },
    { step: "Step 2 / 5", title: "Scan Prescription 1 (Dr. Mehta)", text: "Open Prescription Scanner and test Prescription 1 (Crocin Advance 500 mg) or real PNG OCR!", route: "/prescription-scanner", scenario: null },
    { step: "Step 3 / 5", title: "Detect Duplicate Paracetamol", text: "Medicine Guardian catches Paracetamol across Crocin 500 & Dolo 650 and calculates 2,800 mg/day combined load.", route: "/medicine-guardian", scenario: "duplicate_ingredient" },
    { step: "Step 4 / 5", title: "Pharmacist Review & Sign-Off", text: "Review the warning in Pharmacist Queue, mark reviewed with reason, and export the Safety Report PDF.", route: "/medicine-guardian", scenario: "pending_review" },
    { step: "Step 5 / 5", title: "Emergency QR & Family Care", text: "Switch to Emergency Profile to view the privacy-controlled offline QR card and family health portal.", route: "/emergency-profile", scenario: null },
  ];

  function brandMarkSvg(size) {
    const s = size || 32;
    return `<svg width="${s}" height="${s}" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="flex-shrink:0;"><rect width="36" height="36" rx="10" fill="#1463D9"/><path d="M18 6.5L27.5 10.2V17.4C27.5 23.1 23.5 27.6 18 29.5C12.5 27.6 8.5 23.1 8.5 17.4V10.2L18 6.5Z" fill="#FFFFFF" fill-opacity="0.16" stroke="#FFFFFF" stroke-width="1.8" stroke-linejoin="round"/><path d="M18 13.5V22.5M13.5 18H22.5" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/><circle cx="26.5" cy="9.5" r="3" fill="#0EAAA0" stroke="#1463D9" stroke-width="1.2"/></svg>`;
  }

  function buildNavMarkup(currentRoute, unresolvedCount) {
    return NAV_GROUPS.map((group) => {
      const items = NAV_ITEMS.filter((i) => i.group === group);
      return `
        <div class="nav-group">
          <div class="nav-group-label">${escapeHtml(group)}</div>
          <ul class="nav-list">
            ${items.map((item) => {
              const active = currentRoute === item.route;
              const badgeHtml = item.id === "medicine-guardian" && unresolvedCount > 0
                ? `<span class="nav-badge nav-badge-alert tabular-nums">${unresolvedCount}</span>`
                : item.id === "prescription-scanner"
                ? `<span class="nav-badge nav-badge-ocr">OCR</span>`
                : "";
              return `
                <li>
                  <a href="#${item.route}" class="nav-link${active ? " active" : ""}" data-nav-link title="${escapeHtml(item.label)}">
                    ${UI.icon(item.icon)}
                    <span class="nav-label">${escapeHtml(item.label)}</span>
                    ${badgeHtml}
                  </a>
                </li>
              `;
            }).join("")}
          </ul>
        </div>
      `;
    }).join("");
  }

  function wrapWithShell(currentRoute, pageHtml) {
    const d = State.getData();
    const patient = State.getActivePatient();
    const allAlerts = State.getAllPatientAlerts();
    const activeAlerts = allAlerts[patient.id] || [];
    const unresolvedForPatient = activeAlerts.filter((a) => a.reviewStatus !== "reviewed" && a.reviewStatus !== "dismissed").length;
    const pendingReviewsTotal = d.pharmacistReviews.filter((r) => r.status === "pending" || r.status === "in_review" || r.status === "clarification_requested").length;
    const activeScenario = DEMO_SCENARIOS.find((s) => s.id === d.activeScenarioId) || DEMO_SCENARIOS[0];
    const collapsed = Boolean(d.ui.sidebarCollapsed);

    return `
      <div class="app-layout">
        <!-- Desktop Sidebar -->
        <aside class="sidebar${collapsed ? " collapsed" : ""}">
          <div class="sidebar-brand">
            <a href="#/" class="brand-link">
              ${brandMarkSvg(32)}
              <div class="brand-text">
                <div class="brand-name">MEDGUARD <span>360</span></div>
                <div class="brand-tag">Pure HTML • JS</div>
              </div>
            </a>
            <button type="button" class="sidebar-toggle" id="sidebar-collapse-btn" aria-label="Toggle sidebar">
              ${UI.icon(collapsed ? "panel-left-open" : "panel-left-close")}
            </button>
          </div>
          <nav class="sidebar-nav" aria-label="Main navigation">
            ${buildNavMarkup(currentRoute, unresolvedForPatient)}
          </nav>
          <div class="sidebar-footer">
            <div class="sidebar-status-box">
              <div class="fw-700" style="color:#14243A;margin-bottom:3px;"><span class="status-dot-live"></span>In-Memory Demo Mode</div>
              <div>No backend, no database, no browser storage. Pure static HTML/CSS/JS.</div>
            </div>
          </div>
        </aside>

        <!-- Main Column -->
        <div class="app-main-col">
          <header class="topbar">
            <div class="topbar-left">
              <button type="button" class="mobile-menu-btn" id="mobile-menu-open" aria-label="Open navigation menu">
                ${UI.icon("menu")}
              </button>
              <a href="#/" class="mobile-brand">
                ${brandMarkSvg(28)}
                <span class="mobile-brand-text">MEDGUARD <span>360</span></span>
              </a>

              <button type="button" class="global-search-trigger" id="global-search-btn" title="Quick search (Ctrl+K)">
                <span class="flex-row" style="gap:6px;">${UI.icon("search")}<span>Search app...</span></span>
                <span class="kbd-pill">Ctrl K</span>
              </button>

              <div class="topbar-dropdown-wrap">
                <button type="button" class="scenario-trigger" id="scenario-menu-btn">
                  ${UI.icon("sparkles")}
                  <span>${escapeHtml(activeScenario.shortLabel)}</span>
                  ${UI.icon("chevron-down")}
                </button>
                ${openMenu === "scenario" ? `
                  <div class="dropdown-menu dropdown-left">
                    <div class="dropdown-head">
                      <div class="dropdown-head-title">Demo Scenario Selector</div>
                      <div class="dropdown-head-sub">Jump to deterministic demo states</div>
                    </div>
                    <div class="dropdown-list">
                      ${DEMO_SCENARIOS.map((sc) => `
                        <button type="button" class="dropdown-item${sc.id === d.activeScenarioId ? " active" : ""}" data-pick-scenario="${sc.id}" data-pick-route="${sc.recommendedRoute}">
                          <div class="flex-1 min-w-0">
                            <div class="text-xs fw-700">${escapeHtml(sc.label)}</div>
                            <div class="text-xs text-muted" style="font-size:0.68rem;">${escapeHtml(sc.expectedOutcome)}</div>
                          </div>
                          ${sc.id === d.activeScenarioId ? UI.icon("check-circle-2") : ""}
                        </button>
                      `).join("")}
                    </div>
                  </div>
                ` : ""}
              </div>
            </div>

            <div class="topbar-right">
              <div class="topbar-dropdown-wrap">
                <button type="button" class="patient-trigger" id="patient-menu-btn" aria-label="Switch active patient">
                  <span class="avatar avatar-sm" style="background:${patient.accentColor};">${escapeHtml(patient.avatarInitials)}</span>
                  <div class="patient-trigger-meta">
                    <div class="patient-trigger-name">${escapeHtml(patient.fullName)}</div>
                    <div class="patient-trigger-sub">${escapeHtml(patient.relationshipLabel)} • ${escapeHtml(patient.bloodGroup)}</div>
                  </div>
                  ${UI.icon("chevron-down")}
                </button>
                ${openMenu === "patient" ? `
                  <div class="dropdown-menu dropdown-right">
                    <div class="dropdown-head">
                      <div class="dropdown-head-title">Unified Patient Profile</div>
                      <div class="dropdown-head-sub">All 15 modules update instantly</div>
                    </div>
                    <div class="dropdown-list">
                      ${d.patients.map((p) => {
                        const alerts = (allAlerts[p.id] || []).filter((a) => a.reviewStatus !== "reviewed" && a.reviewStatus !== "dismissed").length;
                        return `
                          <button type="button" class="dropdown-item${p.id === patient.id ? " active" : ""}" data-pick-patient="${p.id}">
                            <span class="avatar avatar-md" style="background:${p.accentColor};">${escapeHtml(p.avatarInitials)}</span>
                            <div class="flex-1 min-w-0">
                              <div class="text-xs fw-700 truncate">${escapeHtml(p.fullName)}</div>
                              <div class="text-xs text-muted" style="font-size:0.68rem;">${escapeHtml(p.relationshipLabel)} • ${p.age}Y • ${escapeHtml(p.bloodGroup)}</div>
                            </div>
                            ${alerts > 0 ? UI.badge(String(alerts), "danger") : UI.badge("Clear", "success")}
                          </button>
                        `;
                      }).join("")}
                    </div>
                  </div>
                ` : ""}
              </div>

              <div class="topbar-dropdown-wrap">
                <button type="button" class="bell-btn" id="notif-menu-btn" aria-label="Notifications">
                  ${UI.icon("bell")}
                  ${pendingReviewsTotal > 0 ? `<span class="bell-count tabular-nums">${pendingReviewsTotal}</span>` : ""}
                </button>
                ${openMenu === "notif" ? `
                  <div class="dropdown-menu dropdown-right">
                    <div class="dropdown-head flex-between">
                      <span class="dropdown-head-title">Simulated Alerts</span>
                      ${UI.badge("LIVE DEMO", "teal")}
                    </div>
                    <div class="dropdown-list" style="padding:8px;">
                      ${unresolvedForPatient > 0 ? `
                        <a href="#/medicine-guardian" class="sub-box-danger" style="display:block;font-size:0.74rem;" data-close-menu>
                          <strong>${unresolvedForPatient} Safety Flag(s) for ${escapeHtml(patient.fullName)}</strong><br/>
                          Open Medicine Guardian to review.
                        </a>
                      ` : ""}
                      <a href="#/medicine-schedule" class="sub-box" style="display:block;font-size:0.74rem;" data-close-menu>
                        <strong>Dose Reminders Active</strong><br/>
                        In-app reminders (${d.settings.notifications.reminderLeadMinutes} min lead).
                      </a>
                      <a href="#/diagnostics" class="sub-box" style="display:block;font-size:0.74rem;" data-close-menu>
                        <strong>Pending Lab Follow-ups</strong><br/>
                        ${d.diagnostics.filter((x) => x.doctorReviewStatus !== "reviewed").length} report(s) pending or scheduled.
                      </a>
                      <button type="button" class="btn btn-secondary btn-sm btn-block" id="sample-toast-btn">Trigger Sample Reminder</button>
                    </div>
                  </div>
                ` : ""}
              </div>

              <button type="button" class="btn btn-secondary btn-sm tour-trigger-btn" id="topbar-tour-btn" title="Start Hackathon Pitch Walkthrough">
                ${UI.icon("play-circle")}<span>Pitch Tour</span>
              </button>

              <button type="button" class="btn btn-outline btn-sm reset-topbar-btn" id="topbar-reset-btn" title="Reset demo data">
                ${UI.icon("rotate-ccw")}<span>Reset</span>
              </button>
            </div>
          </header>

          <main class="page-content animate-in" id="page-content">
            ${pageHtml}
          </main>
        </div>

        ${tourActive ? (() => {
          const st = DEMO_TOUR_STEPS[tourStepIndex] || DEMO_TOUR_STEPS[0];
          return `
            <div class="demo-tour-card" role="region" aria-label="Guided Demo Tour">
              <div class="flex-between" style="margin-bottom:8px;">
                <span class="demo-tour-step-pill">${st.step} • PITCH TOUR</span>
                <button type="button" id="tour-close-btn" style="border:0;background:transparent;color:#94A3B8;cursor:pointer;padding:2px;" aria-label="Close tour">${UI.icon("x")}</button>
              </div>
              <div class="text-sm fw-700" style="color:#FFFFFF;">${escapeHtml(st.title)}</div>
              <p class="text-xs" style="color:#CBD5E1;margin:5px 0 12px;line-height:1.45;">${escapeHtml(st.text)}</p>
              <div class="flex-between">
                <button type="button" class="btn btn-sm btn-outline" id="tour-prev-btn" ${tourStepIndex === 0 ? "disabled" : ""} style="background:rgba(255,255,255,0.1);border-color:rgba(255,255,255,0.2);color:#FFFFFF;">Prev</button>
                <div class="flex-row" style="gap:6px;">
                  <button type="button" class="btn btn-sm btn-teal" id="tour-go-btn">Open Screen</button>
                  <button type="button" class="btn btn-sm btn-primary" id="tour-next-btn">${tourStepIndex >= DEMO_TOUR_STEPS.length - 1 ? "Finish" : "Next Step"}</button>
                </div>
              </div>
            </div>
          `;
        })() : ""}

        <!-- Mobile Slide-Over Drawer -->
        ${mobileDrawerOpen ? `
          <div class="drawer-backdrop" id="mobile-drawer-backdrop">
            <div class="drawer-panel">
              <div class="sidebar-brand">
                <div class="brand-link">
                  ${brandMarkSvg(28)}
                  <div>
                    <div class="brand-name">MEDGUARD <span>360</span></div>
                    <div class="brand-tag">15 Connected Modules</div>
                  </div>
                </div>
                <button type="button" class="modal-close" id="mobile-drawer-close" aria-label="Close menu">${UI.icon("x")}</button>
              </div>
              <div class="drawer-scenario-box">
                <label class="label" for="mobile-scenario-sel">Demo Scenario</label>
                <select class="select" id="mobile-scenario-sel" style="height:34px;font-size:0.76rem;">
                  ${DEMO_SCENARIOS.map((sc) => `<option value="${sc.id}" data-route="${sc.recommendedRoute}"${sc.id === d.activeScenarioId ? " selected" : ""}>${escapeHtml(sc.label)}</option>`).join("")}
                </select>
              </div>
              <nav class="sidebar-nav">${buildNavMarkup(currentRoute, unresolvedForPatient)}</nav>
              <div class="drawer-footer">
                <button type="button" class="btn btn-outline btn-sm btn-block" id="drawer-reset-btn">${UI.icon("rotate-ccw")} Reset Demo Data</button>
              </div>
            </div>
          </div>
        ` : ""}

        <!-- Mobile Bottom Nav -->
        <nav class="mobile-bottom-nav" aria-label="Mobile navigation">
          ${MOBILE_BOTTOM_ROUTES.map((route) => {
            const item = NAV_ITEMS.find((n) => n.route === route);
            const active = currentRoute === route;
            const dot = item.id === "medicine-guardian" && unresolvedForPatient > 0
              ? `<span class="bottom-dot tabular-nums">${unresolvedForPatient}</span>`
              : "";
            return `<a href="#${route}" class="bottom-nav-item${active ? " active" : ""}">${UI.icon(item.icon)}${dot}<span>${escapeHtml(item.shortLabel)}</span></a>`;
          }).join("")}
          <button type="button" class="bottom-nav-item" id="mobile-bottom-more">${UI.icon("menu")}<span>More</span></button>
        </nav>
      </div>
    `;
  }

  function bindShellEvents(rerender) {
    const collapseBtn = document.getElementById("sidebar-collapse-btn");
    if (collapseBtn) collapseBtn.addEventListener("click", () => {
      State.setUi({ sidebarCollapsed: !State.getData().ui.sidebarCollapsed }, true);
      rerender();
    });

    const pBtn = document.getElementById("patient-menu-btn");
    if (pBtn) pBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openMenu = openMenu === "patient" ? null : "patient";
      rerender();
    });

    const sBtn = document.getElementById("scenario-menu-btn");
    if (sBtn) sBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openMenu = openMenu === "scenario" ? null : "scenario";
      rerender();
    });

    const nBtn = document.getElementById("notif-menu-btn");
    if (nBtn) nBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openMenu = openMenu === "notif" ? null : "notif";
      rerender();
    });

    document.querySelectorAll("[data-pick-patient]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openMenu = null;
        State.switchPatient(btn.dataset.pickPatient);
      });
    });

    document.querySelectorAll("[data-pick-scenario]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openMenu = null;
        const sc = State.applyDemoScenario(btn.dataset.pickScenario);
        if (sc) global.location.hash = `#${sc.recommendedRoute}`;
      });
    });

    document.querySelectorAll("[data-close-menu]").forEach((el) => {
      el.addEventListener("click", () => { openMenu = null; });
    });

    const sampleToastBtn = document.getElementById("sample-toast-btn");
    if (sampleToastBtn) sampleToastBtn.addEventListener("click", () => {
      openMenu = null;
      Notify.info(`Reminder: Check afternoon medicines for ${State.getActivePatient().fullName}`, "Simulated in-app reminder notification.");
      rerender();
    });

    const topReset = document.getElementById("topbar-reset-btn");
    if (topReset) topReset.addEventListener("click", () => { openMenu = null; State.resetDemoData(); });

    const gsBtn = document.getElementById("global-search-btn");
    if (gsBtn) gsBtn.addEventListener("click", () => { openMenu = null; UI.openCommandPalette(); });

    const tourBtn = document.getElementById("topbar-tour-btn");
    if (tourBtn) tourBtn.addEventListener("click", () => {
      tourActive = !tourActive;
      if (tourActive) {
        tourStepIndex = 0;
        const st = DEMO_TOUR_STEPS[0];
        if (st.scenario) State.applyDemoScenario(st.scenario);
        global.location.hash = `#${st.route}`;
      }
      rerender();
    });

    const tClose = document.getElementById("tour-close-btn");
    if (tClose) tClose.addEventListener("click", () => { tourActive = false; rerender(); });
    const tPrev = document.getElementById("tour-prev-btn");
    if (tPrev) tPrev.addEventListener("click", () => {
      if (tourStepIndex > 0) {
        tourStepIndex--;
        const st = DEMO_TOUR_STEPS[tourStepIndex];
        global.location.hash = `#${st.route}`;
        rerender();
      }
    });
    const tGo = document.getElementById("tour-go-btn");
    if (tGo) tGo.addEventListener("click", () => {
      const st = DEMO_TOUR_STEPS[tourStepIndex];
      if (st.scenario) State.applyDemoScenario(st.scenario);
      global.location.hash = `#${st.route}`;
    });
    const tNext = document.getElementById("tour-next-btn");
    if (tNext) tNext.addEventListener("click", () => {
      if (tourStepIndex >= DEMO_TOUR_STEPS.length - 1) {
        tourActive = false;
        Notify.success("Hackathon Pitch Tour Complete!", "Use Ctrl+K anytime to jump to any of the 15 modules.");
        rerender();
      } else {
        tourStepIndex++;
        const st = DEMO_TOUR_STEPS[tourStepIndex];
        if (st.scenario) State.applyDemoScenario(st.scenario);
        global.location.hash = `#${st.route}`;
        rerender();
      }
    });

    const mobileOpen = document.getElementById("mobile-menu-open");
    if (mobileOpen) mobileOpen.addEventListener("click", () => { mobileDrawerOpen = true; rerender(); });
    const mobileMore = document.getElementById("mobile-bottom-more");
    if (mobileMore) mobileMore.addEventListener("click", () => { mobileDrawerOpen = true; rerender(); });

    const drawerClose = document.getElementById("mobile-drawer-close");
    if (drawerClose) drawerClose.addEventListener("click", () => { mobileDrawerOpen = false; rerender(); });

    const drawerBackdrop = document.getElementById("mobile-drawer-backdrop");
    if (drawerBackdrop) drawerBackdrop.addEventListener("click", (e) => {
      if (e.target === drawerBackdrop) { mobileDrawerOpen = false; rerender(); }
    });

    const drawerReset = document.getElementById("drawer-reset-btn");
    if (drawerReset) drawerReset.addEventListener("click", () => { mobileDrawerOpen = false; State.resetDemoData(); });

    const mobileScenario = document.getElementById("mobile-scenario-sel");
    if (mobileScenario) mobileScenario.addEventListener("change", () => {
      mobileDrawerOpen = false;
      const sc = State.applyDemoScenario(mobileScenario.value);
      if (sc) global.location.hash = `#${sc.recommendedRoute}`;
    });

    document.querySelectorAll("[data-nav-link]").forEach((el) => {
      el.addEventListener("click", () => { mobileDrawerOpen = false; openMenu = null; });
    });

    // Click anywhere outside dropdown closes it
    document.body.onclick = (e) => {
      if (openMenu && !e.target.closest(".topbar-dropdown-wrap")) {
        openMenu = null;
        rerender();
      }
    };
  }

  // Global Ctrl+K shortcut for Command Palette
  if (typeof window !== "undefined") {
    window.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        UI.openCommandPalette();
      }
    });
  }

  global.MedGuardShell = {
    NAV_ITEMS,
    NAV_GROUPS,
    brandMarkSvg,
    wrapWithShell,
    bindShellEvents,
    startPitchTour() {
      tourActive = true;
      tourStepIndex = 0;
      const st = DEMO_TOUR_STEPS[0];
      if (st.scenario) State.applyDemoScenario(st.scenario);
      global.location.hash = `#${st.route}`;
    },
    closeOverlays() { openMenu = null; mobileDrawerOpen = false; },
  };
})(window);
