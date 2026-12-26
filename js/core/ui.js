/**
 * MEDGUARD 360 — Shared UI Components, Modal System, Chart.js Registry & AddMedicationModal
 */
(function (global) {
  "use strict";

  const { escapeHtml, getTodayIso, SLOT_META } = global.MedGuardUtils;
  const State = global.MedGuardState;
  const Notify = global.MedGuardNotify;

  const activeCharts = [];

  function refreshIcons() {
    if (global.lucide && typeof global.lucide.createIcons === "function") {
      global.lucide.createIcons();
    }
  }

  function icon(name, extraClass) {
    return `<i data-lucide="${escapeHtml(name)}"${extraClass ? ` class="${escapeHtml(extraClass)}"` : ""}></i>`;
  }

  function badge(text, variant) {
    return `<span class="badge badge-${variant || "neutral"}">${text}</span>`;
  }

  function banner(htmlContent, tone, compact) {
    const t = tone || "info";
    const iconName = t === "warning" ? "alert-triangle" : t === "danger" ? "shield-alert" : t === "success" ? "check-circle-2" : "info";
    return `<div class="banner banner-${t}${compact ? " banner-compact" : ""}">${icon(iconName)}<div class="flex-1">${htmlContent}</div></div>`;
  }

  function sectionHeader({ title, description, badgeHtml, actionsHtml }) {
    return `
      <div class="section-header">
        <div class="min-w-0">
          <div class="section-title-row">
            <h1 class="section-title">${escapeHtml(title)}</h1>
            ${badgeHtml || ""}
          </div>
          ${description ? `<p class="section-desc">${escapeHtml(description)}</p>` : ""}
        </div>
        ${actionsHtml ? `<div class="section-actions">${actionsHtml}</div>` : ""}
      </div>
    `;
  }

  function kpiCard({ label, value, sublabel, iconName, tone, href }) {
    const inner = `
      <div class="kpi-card${href ? " card-interactive" : ""}">
        <div class="kpi-top">
          <span class="kpi-label">${escapeHtml(label)}</span>
          <div class="kpi-icon kpi-icon-${tone || "blue"}">${icon(iconName)}</div>
        </div>
        <div>
          <div class="kpi-value">${escapeHtml(value)}</div>
          ${sublabel ? `<div class="kpi-sub truncate">${escapeHtml(sublabel)}</div>` : ""}
        </div>
      </div>
    `;
    return href ? `<a href="#${href}" style="display:block;height:100%;">${inner}</a>` : inner;
  }

  function tabs(items, activeId, attrName) {
    const attr = attrName || "data-tab";
    return `
      <div class="tabs">
        ${items.map((it) => `
          <button type="button" class="tab-btn${it.id === activeId ? " active" : ""}" ${attr}="${escapeHtml(it.id)}">
            <span>${escapeHtml(it.label)}</span>
            ${typeof it.count === "number" ? `<span class="tab-count">${it.count}</span>` : ""}
          </button>
        `).join("")}
      </div>
    `;
  }

  function emptyState({ iconName, title, description, actionHtml }) {
    return `
      <div class="empty-state">
        <div class="empty-icon">${icon(iconName)}</div>
        <h3>${escapeHtml(title)}</h3>
        <p>${escapeHtml(description)}</p>
        ${actionHtml ? `<div style="margin-top:16px;">${actionHtml}</div>` : ""}
      </div>
    `;
  }

  function switchBtn(checked, attrs, label) {
    return `<button type="button" role="switch" aria-checked="${checked ? "true" : "false"}" aria-label="${escapeHtml(label || "Toggle")}" class="switch" ${attrs}><span class="switch-thumb"></span></button>`;
  }

  /* Chart.js lifecycle helpers */
  function destroyPageCharts() {
    while (activeCharts.length) {
      const c = activeCharts.pop();
      try { c.destroy(); } catch { /* ignore */ }
    }
  }

  function createChart(canvasId, config) {
    if (!global.Chart) return null;
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    const existing = global.Chart.getChart ? global.Chart.getChart(canvas) : null;
    if (existing) existing.destroy();
    const chart = new global.Chart(canvas.getContext("2d"), config);
    activeCharts.push(chart);
    return chart;
  }

  /* Modal Manager */
  let modalEscHandler = null;

  function closeModal() {
    const root = document.getElementById("modal-root");
    if (root) root.innerHTML = "";
    document.body.style.overflow = "";
    if (modalEscHandler) {
      window.removeEventListener("keydown", modalEscHandler);
      modalEscHandler = null;
    }
  }

  function openModal({ title, subtitle, bodyHtml, size, onMount }) {
    const root = document.getElementById("modal-root");
    if (!root) return;
    const sizeClass = size === "sm" ? "modal-sm" : size === "lg" ? "modal-lg" : "";
    root.innerHTML = `
      <div class="modal-backdrop" id="active-modal-backdrop" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
        <div class="modal-panel ${sizeClass}">
          <div class="modal-head">
            <div class="min-w-0">
              <h2 class="modal-title truncate">${escapeHtml(title)}</h2>
              ${subtitle ? `<p class="modal-sub">${escapeHtml(subtitle)}</p>` : ""}
            </div>
            <button type="button" class="modal-close" id="active-modal-close" aria-label="Close modal">${icon("x")}</button>
          </div>
          <div class="modal-body" id="active-modal-body">${bodyHtml}</div>
        </div>
      </div>
    `;
    document.body.style.overflow = "hidden";
    refreshIcons();

    const closeBtn = document.getElementById("active-modal-close");
    const backdrop = document.getElementById("active-modal-backdrop");
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    if (backdrop) backdrop.addEventListener("click", (e) => { if (e.target === backdrop) closeModal(); });

    if (modalEscHandler) window.removeEventListener("keydown", modalEscHandler);
    modalEscHandler = (e) => { if (e.key === "Escape") closeModal(); };
    window.addEventListener("keydown", modalEscHandler);

    if (typeof onMount === "function") onMount(document.getElementById("active-modal-body"));
  }

  /* Shared Add Medication Modal (used by Dashboard, Medicine Guardian, Medicine Schedule) */
  function openAddMedicationModal() {
    const d = State.getData();
    const patient = State.getActivePatient();
    let selectedSlots = new Set(["morning"]);

    const renderSuggestions = (q) => {
      const query = String(q || "").trim().toLowerCase();
      return d.catalogue
        .filter((m) => !query || m.brandName.toLowerCase().includes(query) || m.genericName.toLowerCase().includes(query))
        .slice(0, 6)
        .map((m) => `<button type="button" class="chip-btn" data-cat-pick="${escapeHtml(m.id)}">${escapeHtml(m.brandName)} (${escapeHtml(m.strengthLabel)})</button>`)
        .join("");
    };

    const bodyHtml = `
      <div class="sub-box stack-sm" style="margin-bottom:14px;">
        <div class="flex-row text-xs fw-700">${icon("search")} Quick-fill from Demo Indian Medicine Catalogue</div>
        <input type="text" class="input" id="am-cat-search" placeholder="Search Crocin, Dolo 650, Combiflam, Augmentin, Ecosprin..." />
        <div class="flex-row flex-wrap" id="am-cat-chips">${renderSuggestions("")}</div>
      </div>
      <form id="am-form" class="stack-sm">
        <div class="grid sm-cols-2 grid-gap-sm">
          <div><label class="label" for="am-brand">Brand Name *</label><input class="input" id="am-brand" required placeholder="e.g., Dolo 650" /></div>
          <div><label class="label" for="am-generic">Active Ingredient / Generic *</label><input class="input" id="am-generic" required placeholder="e.g., Paracetamol" /></div>
          <div><label class="label" for="am-strength">Strength *</label><input class="input" id="am-strength" required placeholder="e.g., 650 mg" /></div>
          <div>
            <label class="label" for="am-form-type">Dosage Form</label>
            <select class="select" id="am-form-type">
              <option>Tablet</option><option>Capsule</option><option>Syrup</option><option>Injection</option><option>Inhaler</option><option>Drops</option>
            </select>
          </div>
          <div><label class="label" for="am-doctor">Prescribing Doctor *</label><input class="input" id="am-doctor" required value="Dr. Arvind Mehta" /></div>
          <div><label class="label" for="am-duration">Duration (Days)</label><input class="input" id="am-duration" type="number" min="1" max="365" value="7" /></div>
          <div><label class="label" for="am-freq">Frequency *</label><input class="input" id="am-freq" required value="1 tab OD after food" /></div>
          <div><label class="label" for="am-inst">Instructions</label><input class="input" id="am-inst" value="After food" /></div>
        </div>
        <div>
          <span class="label">Schedule Time Slots *</span>
          <div class="grid cols-2 sm-cols-4 grid-gap-sm" id="am-slot-group">
            ${["morning", "afternoon", "evening", "night"].map((s) => `<button type="button" class="slot-pill${s === "morning" ? " active" : ""}" data-am-slot="${s}">${SLOT_META[s].label}</button>`).join("")}
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline" id="am-cancel">Cancel</button>
          <button type="submit" class="btn btn-primary">Add &amp; Run Safety Check</button>
        </div>
      </form>
    `;

    openModal({
      title: `Add Medicine to ${patient.fullName}`,
      subtitle: "Safety engine immediately re-checks duplicates, sample interactions, and allergies",
      size: "lg",
      bodyHtml,
      onMount(body) {
        const searchEl = body.querySelector("#am-cat-search");
        const chipsEl = body.querySelector("#am-cat-chips");
        const bindChips = () => {
          chipsEl.querySelectorAll("[data-cat-pick]").forEach((btn) => {
            btn.addEventListener("click", () => {
              const item = d.catalogue.find((c) => c.id === btn.dataset.catPick);
              if (!item) return;
              body.querySelector("#am-brand").value = item.brandName;
              body.querySelector("#am-generic").value = item.genericName;
              body.querySelector("#am-strength").value = item.strengthLabel;
              body.querySelector("#am-form-type").value = item.dosageForm;
              body.querySelector("#am-inst").value = item.foodInstruction || "After food";
            });
          });
        };
        bindChips();
        searchEl.addEventListener("input", () => {
          chipsEl.innerHTML = renderSuggestions(searchEl.value);
          bindChips();
        });

        body.querySelectorAll("[data-am-slot]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const s = btn.dataset.amSlot;
            if (selectedSlots.has(s)) selectedSlots.delete(s);
            else selectedSlots.add(s);
            btn.classList.toggle("active", selectedSlots.has(s));
          });
        });

        body.querySelector("#am-cancel").addEventListener("click", closeModal);
        body.querySelector("#am-form").addEventListener("submit", (e) => {
          e.preventDefault();
          const brandName = body.querySelector("#am-brand").value.trim();
          const genericName = body.querySelector("#am-generic").value.trim();
          const strengthLabel = body.querySelector("#am-strength").value.trim();
          const dosageForm = body.querySelector("#am-form-type").value;
          const prescribingDoctorName = body.querySelector("#am-doctor").value.trim();
          const durVal = body.querySelector("#am-duration").value;
          const frequencyLabel = body.querySelector("#am-freq").value.trim();
          const instructions = body.querySelector("#am-inst").value.trim();
          const timesOfDay = Array.from(selectedSlots);
          if (!brandName || !genericName || !strengthLabel || !timesOfDay.length) {
            Notify.error("Please fill all required fields and pick at least one time slot.");
            return;
          }
          const catMatch = d.catalogue.find((c) => c.brandName.toLowerCase() === brandName.toLowerCase());
          const activeIngredients = catMatch
            ? catMatch.activeIngredients.map((i) => ({ ...i }))
            : genericName.split("+").map((p) => ({ name: p.trim(), unit: "mg", classTag: "manual-entry" })).filter((i) => i.name);
          const scheduledTimes = {};
          timesOfDay.forEach((s) => { scheduledTimes[s] = SLOT_META[s].defaultTime; });
          State.addMedicationManually({
            catalogueId: catMatch ? catMatch.id : undefined,
            prescribingDoctorName,
            brandName,
            genericName,
            activeIngredients,
            strengthLabel,
            dosageForm,
            frequencyLabel,
            timesOfDay,
            scheduledTimes,
            durationDays: durVal ? Number(durVal) : undefined,
            startDate: getTodayIso(),
            status: "active",
            instructions,
            source: "manual",
            costPerCourseInr: catMatch ? catMatch.samplePriceInr : undefined,
            reminderEnabled: true,
          });
          closeModal();
        });
      },
    });
  }

  /* Command Palette (Ctrl+K) */
  function openCommandPalette() {
    const d = State.getData();
    const navItems = global.MedGuardShell ? global.MedGuardShell.NAV_ITEMS : [];
    const alerts = State.getActivePatientAlerts();

    const searchCatalog = (q) => {
      const query = String(q || "").trim().toLowerCase();
      const rows = [];

      navItems.forEach((n) => {
        if (!query || n.label.toLowerCase().includes(query) || n.group.toLowerCase().includes(query)) {
          rows.push({ kind: "Module", title: n.label, sub: n.group, icon: n.icon, action: () => { global.location.hash = `#${n.route}`; } });
        }
      });

      d.patients.forEach((p) => {
        if (!query || p.fullName.toLowerCase().includes(query) || p.relationshipLabel.toLowerCase().includes(query) || p.bloodGroup.toLowerCase().includes(query)) {
          rows.push({ kind: "Switch Patient", title: p.fullName, sub: `${p.relationshipLabel} • ${p.age}Y • ${p.bloodGroup}`, icon: "users", action: () => { State.switchPatient(p.id); } });
        }
      });

      d.catalogue.forEach((m) => {
        if (query && (m.brandName.toLowerCase().includes(query) || m.genericName.toLowerCase().includes(query))) {
          rows.push({
            kind: "Catalogue",
            title: `${m.brandName} (${m.strengthLabel})`,
            sub: `${m.genericName} • Sample ₹${m.samplePriceInr} — View Generics`,
            icon: "pill",
            action: () => {
              State.setUi({ genericSearch: m.genericName }, true);
              global.location.hash = "#/generic-medicines";
            },
          });
        }
      });

      if (query) {
        alerts.forEach((a) => {
          if (a.title.toLowerCase().includes(query) || a.summary.toLowerCase().includes(query)) {
            rows.push({ kind: "Active Alert", title: a.title, sub: a.summary, icon: "shield-alert", action: () => { global.location.hash = "#/medicine-guardian"; } });
          }
        });
      }

      return rows.slice(0, 12);
    };

    const renderList = (rows) => {
      if (!rows.length) return `<div class="text-xs text-muted" style="padding:22px;text-align:center;">No matching modules, medicines, or profiles found.</div>`;
      return rows.map((r, idx) => `
        <button type="button" class="cmd-item" data-cmd-idx="${idx}">
          <div class="flex-row min-w-0">
            ${icon(r.icon)}
            <div class="min-w-0">
              <div class="text-xs fw-700 truncate">${escapeHtml(r.title)}</div>
              <div class="text-xs text-muted truncate" style="font-size:0.68rem;">${escapeHtml(r.sub)}</div>
            </div>
          </div>
          ${badge(r.kind, r.kind === "Active Alert" ? "danger" : r.kind === "Switch Patient" ? "teal" : r.kind === "Catalogue" ? "blue" : "neutral")}
        </button>
      `).join("");
    };

    let currentRows = searchCatalog("");

    openModal({
      title: "Quick Jump & Search",
      subtitle: "Jump to any module, switch patient profiles, or search the 24-medicine Indian catalogue",
      bodyHtml: `
        <div class="stack-sm">
          <div class="search-wrap">${icon("search")}<input class="input" id="cmd-search-input" placeholder="Type module, Dolo, Crocin, Paracetamol, Rajesh, CBC..." autocomplete="off" /></div>
          <div id="cmd-results" class="stack-xs" style="max-height:360px;overflow-y:auto;">${renderList(currentRows)}</div>
        </div>
      `,
      onMount(body) {
        const inp = body.querySelector("#cmd-search-input");
        const listEl = body.querySelector("#cmd-results");
        const bindItems = () => {
          listEl.querySelectorAll("[data-cmd-idx]").forEach((btn) => {
            btn.addEventListener("click", () => {
              const row = currentRows[Number(btn.dataset.cmdIdx)];
              closeModal();
              if (row && typeof row.action === "function") row.action();
            });
          });
        };
        bindItems();
        setTimeout(() => inp && inp.focus(), 40);
        inp.addEventListener("input", () => {
          currentRows = searchCatalog(inp.value);
          listEl.innerHTML = renderList(currentRows);
          refreshIcons();
          bindItems();
        });
      },
    });
  }

  global.MedGuardUI = {
    refreshIcons,
    icon,
    badge,
    banner,
    sectionHeader,
    kpiCard,
    tabs,
    emptyState,
    switchBtn,
    destroyPageCharts,
    createChart,
    openModal,
    closeModal,
    openAddMedicationModal,
    openCommandPalette,
  };
})(window);
