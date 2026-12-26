/**
 * MEDGUARD 360 — Landing Page (#/)
 */
(function (global) {
  "use strict";

  const { escapeHtml } = global.MedGuardUtils;
  const UI = global.MedGuardUI;
  const State = global.MedGuardState;
  const Shell = global.MedGuardShell;

  const JOURNEY = [
    { step: "01", title: "Scan Prescription 1", detail: "Upload Dr. Mehta's clinic slip (Crocin Advance 500 mg) with OCR & editable review.", route: "/prescription-scanner", icon: "scan-line" },
    { step: "02", title: "Scan Prescription 2", detail: "Add Dr. Rao's walk-in orthopaedic slip (Dolo 650 mg) to the same patient profile.", route: "/prescription-scanner", icon: "layers" },
    { step: "03", title: "Duplicate Detected", detail: "Safety engine matches active ingredient Paracetamol across both brands automatically.", route: "/medicine-guardian", icon: "alert-triangle" },
    { step: "04", title: "Pharmacist Review", detail: "B.Pharm reviewer approves, requests clarification, or dismisses with documented reason.", route: "/medicine-guardian", icon: "user-check" },
    { step: "05", title: "Download Safety PDF", detail: "Health Passport & dashboard update live — export a consolidated safety report PDF.", route: "/dashboard", icon: "file-down" },
  ];

  function render() {
    const d = State.getData();
    const patient = State.getActivePatient();
    const metrics = State.getDashboardMetrics();
    const dupAlert = metrics.activePatientAlerts.find((a) => a.type === "duplicate_ingredient");

    return `
      <div class="landing-wrap">
        <header class="landing-header">
          <div class="landing-container landing-nav-row">
            <a href="#/" class="brand-link">
              ${Shell.brandMarkSvg(34)}
              <div>
                <div class="brand-name">MEDGUARD <span>360</span></div>
                <div class="brand-tag">Pure HTML5 • CSS3 • Vanilla JS</div>
              </div>
            </a>
            <nav class="landing-links">
              <a href="#workflow-section" data-scroll-target="workflow-section">Demo Journey</a>
              <a href="#ecosystem-section" data-scroll-target="ecosystem-section">15 Modules</a>
              <a href="#safeguards-section" data-scroll-target="safeguards-section">Safety Scope</a>
            </nav>
            <div class="flex-row">
              <a href="#/prescription-scanner" class="btn btn-outline btn-sm">${UI.icon("scan-line")}<span>Scan Rx</span></a>
              <a href="#/dashboard" class="btn btn-primary btn-sm"><span>Open Dashboard</span>${UI.icon("arrow-right")}</a>
            </div>
          </div>
        </header>

        <section class="hero-section">
          <div class="landing-container hero-grid">
            <div>
              <div class="hero-eyebrow"><span class="status-dot-live" style="margin:0;"></span>Interactive Hackathon Prototype • Zero Backend / Zero Framework</div>
              <h1 class="hero-title">One Patient. One Health Profile. <span>Complete Healthcare Intelligence.</span></h1>
              <p class="hero-copy">
                MEDGUARD 360 replaces fragmented healthcare screens with one unified patient record. Every module — from prescription OCR and duplicate-ingredient checks to pharmacist review, Health Passport, diagnostics, discharge recovery, and family care — reads and updates the exact same profile live in pure Vanilla JavaScript.
              </p>
              <div class="hero-ctas">
                <a href="#/dashboard" class="btn btn-primary btn-lg">Launch Overview Dashboard ${UI.icon("arrow-right")}</a>
                <button type="button" class="btn btn-teal btn-lg" id="landing-pitch-tour">${UI.icon("play-circle")} Start Guided Pitch Tour</button>
                <a href="#/prescription-scanner" class="btn btn-outline btn-lg">${UI.icon("scan-line")} Prescription Scanner</a>
              </div>
              <div class="hero-stats">
                <div class="hero-stat-card"><div class="hero-stat-val">${metrics.totalPatients}</div><div class="hero-stat-lbl">Seeded Patients</div></div>
                <div class="hero-stat-card"><div class="hero-stat-val">${metrics.activeMedicationPlans}</div><div class="hero-stat-lbl">Active Meds</div></div>
                <div class="hero-stat-card"><div class="hero-stat-val">${d.catalogue.length}</div><div class="hero-stat-lbl">Catalog Entries</div></div>
                <div class="hero-stat-card"><div class="hero-stat-val">${metrics.pendingReviewsTotal}</div><div class="hero-stat-lbl">Pending Reviews</div></div>
              </div>
            </div>

            <div class="live-preview-card">
              <div class="live-preview-head">
                <span class="flex-row">${UI.icon("shield-check")} LIVE STATE • MEDICINE GUARDIAN</span>
                <span style="background:rgba(255,255,255,0.16);padding:2px 9px;border-radius:999px;font-size:0.68rem;">${escapeHtml(patient.fullName)}</span>
              </div>
              <div class="live-preview-body stack-sm">
                <div class="grid cols-2 grid-gap-sm">
                  <div class="sub-box">
                    <div class="text-xs fw-600 text-muted">RX 1 • DR. MEHTA</div>
                    <div class="text-sm fw-700" style="margin-top:3px;">Crocin Advance 500</div>
                    <div class="text-xs text-teal fw-600">Paracetamol 500 mg</div>
                  </div>
                  <div class="sub-box">
                    <div class="text-xs fw-600 text-muted">RX 2 • DR. RAO</div>
                    <div class="text-sm fw-700" style="margin-top:3px;">Dolo 650</div>
                    <div class="text-xs text-teal fw-600">Paracetamol 650 mg</div>
                  </div>
                </div>
                <div class="sub-box-danger">
                  <div class="flex-row" style="align-items:flex-start;">
                    ${UI.icon("alert-triangle")}
                    <div>
                      <div class="text-xs fw-700">${dupAlert ? "WARNING: DUPLICATE ACTIVE INGREDIENT" : "Live Safety Engine Active"}</div>
                      <div class="text-xs" style="margin-top:4px;line-height:1.45;">
                        ${dupAlert ? escapeHtml(dupAlert.summary) + " Requires pharmacist or physician assessment before altering intake." : `Monitoring ${metrics.activePatientMedCount} medicines across ${escapeHtml(patient.fullName)}'s profile.`}
                      </div>
                    </div>
                  </div>
                </div>
                <div class="flex-between divider-top text-xs">
                  <span class="flex-row text-sec fw-600">${UI.icon("check-circle-2")} Synced with Passport &amp; Queue</span>
                  <a href="#/medicine-guardian" class="link-action">Inspect ${UI.icon("arrow-right")}</a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div style="background:#EBF2FC;border-bottom:1px solid #C5DAF7;">
          <div class="landing-container" style="padding-top:10px;padding-bottom:10px;font-size:0.76rem;color:#1D4E89;display:flex;align-items:center;gap:8px;">
            ${UI.icon("info")}
            <span><strong>Prototype Notice:</strong> All patient records, INR prices, pharmacy inventory, and interaction rules are fictional seeded demonstration data running in memory inside your browser. Open directly with VS Code Live Server — no build step required.</span>
          </div>
        </div>

        <section id="workflow-section" class="landing-section">
          <div class="landing-container">
            <div class="flex-between flex-wrap" style="margin-bottom:22px;">
              <div>
                ${UI.badge("Core Hackathon Workflow", "teal")}
                <h2 style="margin:8px 0 4px;font-size:1.75rem;letter-spacing:-0.02em;">From two clinic prescriptions to verified safety report</h2>
                <p class="text-sm text-sec" style="margin:0;">Walk through the end-to-end medication safety loop live without reloading the app.</p>
              </div>
              <a href="#/prescription-scanner" class="btn btn-teal">Start Step 1: Scan Rx ${UI.icon("arrow-right")}</a>
            </div>
            <div class="grid md-cols-3 lg-cols-5">
              ${JOURNEY.map((j) => `
                <a href="#${j.route}" class="card card-interactive" style="display:flex;flex-direction:column;justify-content:space-between;padding:16px;">
                  <div>
                    <div class="flex-between" style="margin-bottom:12px;">
                      <div class="kpi-icon kpi-icon-blue">${UI.icon(j.icon)}</div>
                      <span class="text-xs fw-700 text-muted">STEP ${j.step}</span>
                    </div>
                    <div class="text-sm fw-700">${escapeHtml(j.title)}</div>
                    <p class="text-xs text-sec" style="margin:6px 0 0;line-height:1.5;">${escapeHtml(j.detail)}</p>
                  </div>
                  <div class="divider-top link-action">Open module ${UI.icon("arrow-right")}</div>
                </a>
              `).join("")}
            </div>
          </div>
        </section>

        <section id="ecosystem-section" class="landing-section landing-section-white">
          <div class="landing-container">
            <div style="max-width:680px;margin-bottom:24px;">
              ${UI.badge("Unified Architecture", "blue")}
              <h2 style="margin:8px 0 4px;font-size:1.75rem;letter-spacing:-0.02em;">15 connected modules sharing one live patient profile</h2>
              <p class="text-sm text-sec" style="margin:0;">Switch between Aarav, Rajesh (post-knee replacement), Sunita, Ananya, or Vikram anywhere in the app — every table, chart, alert, QR card, and PDF adapts immediately.</p>
            </div>
            <div class="grid sm-cols-2 lg-cols-3 grid-gap-sm">
              ${Shell.NAV_ITEMS.map((item) => `
                <a href="#${item.route}" class="selectable-card flex-row" style="padding:13px;">
                  <div class="kpi-icon ${item.priority === "critical" ? "" : item.priority === "high" ? "kpi-icon-teal" : "kpi-icon-slate"}" style="${item.priority === "critical" ? "background:#1463D9;color:#FFFFFF;" : ""}">
                    ${UI.icon(item.icon)}
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="text-sm fw-600 truncate">${escapeHtml(item.label)}</div>
                    <div class="text-xs text-muted">${escapeHtml(item.group)}</div>
                  </div>
                  ${item.priority === "critical" ? UI.badge("Core", "blue") : item.priority === "high" ? UI.badge("Key", "teal") : ""}
                </a>
              `).join("")}
            </div>
          </div>
        </section>

        <section id="safeguards-section" class="landing-section">
          <div class="landing-container">
            <div class="card">
              <div class="grid lg-cols-3 grid-gap-lg">
                <div>
                  <h3 style="margin:0;font-size:1.1rem;">Built with responsible clinical boundaries</h3>
                  <p class="text-sm text-sec" style="margin:8px 0 0;">MEDGUARD 360 is explicitly framed as a medication safety decision-support prototype — never a substitute for physicians or registered pharmacists.</p>
                </div>
                <div class="stack-xs text-sm text-sec">
                  <div>• Never prescribes, stops, modifies dosage, or auto-substitutes medicines.</div>
                  <div>• Clearly distinguishes “no known alert in sample dataset” from guaranteed safety.</div>
                  <div>• Separates automated deterministic checks from human pharmacist review.</div>
                </div>
                <div class="stack-xs text-sm text-sec">
                  <div>• Warns when OCR handwriting confidence is low — never invents missing dosages.</div>
                  <div>• Marks all prices, pharmacy distances, and sample rules as illustrative demo data.</div>
                  <div>• Uses fictional Indian healthcare profiles strictly in memory.</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <footer class="landing-footer">
          <div class="landing-container flex-between flex-wrap">
            <div class="flex-row">${Shell.brandMarkSvg(22)}<strong style="color:#14243A;">MEDGUARD 360</strong><span>— Pure HTML5 / CSS3 / Vanilla JS Prototype (No Clinical Validation)</span></div>
            <div class="flex-row"><a href="#/dashboard" class="link-action">Dashboard</a><a href="#/medicine-guardian" class="link-action">Medicine Guardian</a><a href="#/settings" class="link-action">Disclosures</a></div>
          </div>
        </footer>
      </div>
    `;
  }

  function bind() {
    const pitchBtn = document.getElementById("landing-pitch-tour");
    if (pitchBtn) pitchBtn.addEventListener("click", () => Shell.startPitchTour());

    document.querySelectorAll("[data-scroll-target]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const target = document.getElementById(a.dataset.scrollTarget);
        if (target) target.scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  global.MedGuardPages = global.MedGuardPages || {};
  global.MedGuardPages["/"] = { render, bind, useShell: false };
})(window);
