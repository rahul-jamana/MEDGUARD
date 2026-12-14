/**
 * MEDGUARD 360 — Module 15: Settings (#/settings)
 */
(function (global) {
  "use strict";

  const { escapeHtml } = global.MedGuardUtils;
  const UI = global.MedGuardUI;
  const State = global.MedGuardState;
  const Shell = global.MedGuardShell;
  const Notify = global.MedGuardNotify;
  const DEMO_SCENARIOS = global.MedGuardData.DEMO_SCENARIOS;

  function render() {
    const s = State.getData().settings;

    return `
      <div class="stack-lg">
        ${UI.sectionHeader({
          title: "Settings",
          description: "Manage prototype profile preferences, notifications, privacy, live accessibility options, language preferences, and demo state reset.",
        })}

        <div class="grid lg-cols-12 grid-gap-lg">
          <div class="lg-span-7 stack-lg">
            <div class="card">
              <h2 class="card-title flex-row" style="margin-bottom:14px;">${UI.icon("user")} Account Profile (Local Demo)</h2>
              <form id="set-profile-form" class="stack-sm">
                <div class="grid sm-cols-2 grid-gap-sm">
                  <div><label class="label" for="sp-name">Display Name</label><input class="input" id="sp-name" value="${escapeHtml(s.profileDisplayName)}" /></div>
                  <div><label class="label" for="sp-email">Email Address</label><input class="input" type="email" id="sp-email" value="${escapeHtml(s.profileEmail)}" /></div>
                  <div>
                    <label class="label" for="sp-role">Default Role Perspective</label>
                    <select class="select" id="sp-role">
                      <option value="patient"${s.roleMode === "patient" ? " selected" : ""}>Patient / Family Admin</option>
                      <option value="pharmacist"${s.roleMode === "pharmacist" ? " selected" : ""}>Partner Pharmacist</option>
                      <option value="caregiver"${s.roleMode === "caregiver" ? " selected" : ""}>Caregiver</option>
                    </select>
                  </div>
                  <div>
                    <label class="label" for="sp-lang">Preferred Language</label>
                    <select class="select" id="sp-lang">
                      <option value="en-IN"${s.language === "en-IN" ? " selected" : ""}>English (India)</option>
                      <option value="hi-IN"${s.language === "hi-IN" ? " selected" : ""}>Hindi — Demo Label</option>
                      <option value="ta-IN"${s.language === "ta-IN" ? " selected" : ""}>Tamil — Demo Label</option>
                      <option value="mr-IN"${s.language === "mr-IN" ? " selected" : ""}>Marathi — Demo Label</option>
                    </select>
                  </div>
                </div>
                <div><button type="submit" class="btn btn-primary btn-sm">Save Profile Preferences</button></div>
              </form>
            </div>

            <div class="card stack-sm">
              <h2 class="card-title flex-row">${UI.icon("bell")} Notification Preferences</h2>
              ${[
                { k: "doseReminders", lbl: "In-app medicine dose reminders" },
                { k: "safetyAlerts", lbl: "Duplicate & interaction safety alert banners" },
                { k: "pharmacistUpdates", lbl: "Pharmacist review status notifications" },
                { k: "labReminders", lbl: "Upcoming diagnostic test reminders" },
              ].map((it) => `<div class="flex-between text-xs"><span class="fw-600">${it.lbl}</span>${UI.switchBtn(s.notifications[it.k], `data-set-notif="${it.k}"`, it.lbl)}</div>`).join("")}
            </div>

            <div class="grid md-cols-2 grid-gap-lg">
              <div class="card stack-sm">
                <h2 class="card-title flex-row">${UI.icon("accessibility")} Accessibility</h2>
                <div class="flex-between text-xs"><span class="fw-600">Larger interface text</span>${UI.switchBtn(s.accessibility.largerText, `data-set-a11y="largerText"`, "Larger text")}</div>
                <div class="flex-between text-xs"><span class="fw-600">High-contrast status badges</span>${UI.switchBtn(s.accessibility.highContrastBadges, `data-set-a11y="highContrastBadges"`, "High contrast")}</div>
                <div class="flex-between text-xs"><span class="fw-600">Reduced motion</span>${UI.switchBtn(s.accessibility.reducedMotion, `data-set-a11y="reducedMotion"`, "Reduced motion")}</div>
              </div>
              <div class="card stack-sm">
                <h2 class="card-title flex-row">${UI.icon("lock")} Privacy &amp; Access</h2>
                <div class="flex-between text-xs"><span class="fw-600">Emergency QR preview</span>${UI.switchBtn(s.privacy.allowEmergencyQrPreview, `data-set-priv="allowEmergencyQrPreview"`, "QR preview")}</div>
                <div class="flex-between text-xs"><span class="fw-600">Share meds with family</span>${UI.switchBtn(s.privacy.shareWithFamilyDefault, `data-set-priv="shareWithFamilyDefault"`, "Family sharing")}</div>
                <a href="#/family-health" class="link-action" style="margin-top:4px;">${UI.icon("users")} Manage Family Consent &amp; RBAC</a>
              </div>
            </div>
          </div>

          <div class="lg-span-5 stack-lg">
            <div class="card stack-sm">
              <h2 class="card-title flex-row">${UI.icon("sparkles")} Demo Controls &amp; Reset</h2>
              <p class="text-xs text-muted" style="margin:0;">Jump to deterministic hackathon scenarios or restore all initial seeded records.</p>
              <div class="stack-xs">
                ${DEMO_SCENARIOS.slice(1).map((sc) => `<button type="button" class="selectable-card flex-between" style="padding:9px 12px;" data-set-sc="${sc.id}"><span class="text-xs fw-600">${escapeHtml(sc.label)}</span>${UI.badge("Load", "blue")}</button>`).join("")}
              </div>
              <div class="divider-top">
                <button type="button" class="btn btn-danger btn-sm btn-block" id="set-reset-btn">${UI.icon("rotate-ccw")} Reset All Demo Data</button>
              </div>
            </div>

            <div class="card stack-sm">
              <div class="flex-row" style="gap:10px;">${Shell.brandMarkSvg(36)}<div><h2 class="card-title">About MEDGUARD 360</h2><div class="text-xs text-muted">Version 1.0 • Pure HTML5 / CSS3 / Vanilla JS</div></div></div>
              <p class="text-xs text-sec" style="margin:0;line-height:1.55;">
                “One Patient. One Health Profile. Complete Healthcare Intelligence.” Runs purely in memory inside one shared SPA shell — zero backend, zero database, zero React/Next.js/TypeScript/Tailwind, zero localStorage/sessionStorage. Open directly via VS Code Live Server.
              </p>
              ${UI.banner(`<strong>Demo-Data &amp; Clinical Safety Disclosure:</strong> All patients, ABHA demo IDs, prescriptions, labs, INR prices, pharmacy locations, and interaction rules are fictional seeded data. <strong>Not clinically validated.</strong>`, "warning", true)}
              <div class="text-xs text-muted">UI copy remains English (India demo formatting: INR).</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function bind() {
    const form = document.getElementById("set-profile-form");
    if (form) form.addEventListener("submit", (e) => {
      e.preventDefault();
      State.updateSettings({
        profileDisplayName: document.getElementById("sp-name").value.trim(),
        profileEmail: document.getElementById("sp-email").value.trim(),
        roleMode: document.getElementById("sp-role").value,
        language: document.getElementById("sp-lang").value,
      });
    });
    document.querySelectorAll("[data-set-notif]").forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.setNotif;
      State.updateSettings({ notifications: { [k]: !State.getData().settings.notifications[k] } });
    }));
    document.querySelectorAll("[data-set-a11y]").forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.setA11y;
      State.updateSettings({ accessibility: { [k]: !State.getData().settings.accessibility[k] } });
    }));
    document.querySelectorAll("[data-set-priv]").forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.setPriv;
      State.updateSettings({ privacy: { [k]: !State.getData().settings.privacy[k] } });
    }));
    document.querySelectorAll("[data-set-sc]").forEach((b) => b.addEventListener("click", () => {
      const sc = State.applyDemoScenario(b.dataset.setSc);
      if (sc) global.location.hash = `#${sc.recommendedRoute}`;
    }));
    const resetBtn = document.getElementById("set-reset-btn");
    if (resetBtn) resetBtn.addEventListener("click", async () => {
      const confirmed = await Notify.confirm({
        title: "Reset All Demo Data?",
        text: "Restores all 5 patients, 10 prescriptions, 16 medications, 10 pharmacist reviews, labs, and settings.",
        icon: "warning",
        confirmText: "Yes, Reset Demo",
        danger: true,
      });
      if (confirmed) State.resetDemoData();
    });
  }

  global.MedGuardPages = global.MedGuardPages || {};
  global.MedGuardPages["/settings"] = { render, bind, useShell: true };
})(window);
