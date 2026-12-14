/**
 * MEDGUARD 360 — Module 4: Drug Interaction Checker (#/interaction-checker)
 */
(function (global) {
  "use strict";

  const { escapeHtml, getTodayIso, SEVERITY_META } = global.MedGuardUtils;
  const UI = global.MedGuardUI;
  const State = global.MedGuardState;
  const S = global.MedGuardServices;

  const PRESETS = [
    { label: "Duplicate Paracetamol", sub: "Crocin 500 + Dolo 650", ids: ["med-crocin-500", "med-dolo-650"] },
    { label: "Aspirin + Ibuprofen", sub: "Ecosprin 75 + Combiflam", ids: ["med-ecosprin-75", "med-combiflam"] },
    { label: "Warfarin + Aspirin", sub: "Warf 5 + Ecosprin 75", ids: ["med-warf-5", "med-ecosprin-75"] },
    { label: "Spacing Check", sub: "Thyronorm 50 + Shelcal 500", ids: ["med-thyronorm-50", "med-shelcal-500"] },
    { label: "No Known Demo Alert", sub: "Pan 40 + Okacet 10", ids: ["med-pan-40", "med-okacet-10"] },
  ];

  function render() {
    const d = State.getData();
    const patient = State.getActivePatient();
    const selectedIds = d.ui.interactionSelectedIds || [];
    const search = d.ui.interactionSearch || "";
    const q = search.trim().toLowerCase();

    const selectedItems = selectedIds.map((id) => d.catalogue.find((c) => c.id === id)).filter(Boolean);
    const filteredCatalogue = d.catalogue.filter((m) => !selectedIds.includes(m.id) && (!q || m.brandName.toLowerCase().includes(q) || m.genericName.toLowerCase().includes(q) || m.therapeuticClass.toLowerCase().includes(q)));

    const syntheticMeds = selectedItems.map((c) => ({
      id: `adhoc-${c.id}`, patientId: patient.id, catalogueId: c.id, prescribingDoctorName: "Checker Selection",
      brandName: c.brandName, genericName: c.genericName, activeIngredients: c.activeIngredients, strengthLabel: c.strengthLabel,
      dosageForm: c.dosageForm, frequencyLabel: "Ad-hoc check", timesOfDay: ["morning"], startDate: getTodayIso(), status: "active", missingFields: [],
    }));
    const results = selectedItems.length ? S.checkAdHocCombination({ selectedMeds: syntheticMeds, patient, rules: d.interactionRules }) : [];

    return `
      <div class="stack-lg">
        ${UI.sectionHeader({
          title: "Drug Interaction Checker",
          description: `Test combinations interactively against duplicate-ingredient rules, simulated interaction records, and ${patient.fullName}'s documented allergies.`,
          badgeHtml: UI.badge("Demonstration Rules Only", "warning"),
          actionsHtml: `<button type="button" class="btn btn-outline btn-sm" id="ic-load-patient">Load ${escapeHtml(patient.fullName.split(" ")[0])}&rsquo;s Active Meds</button>`,
        })}
        ${UI.banner(`<strong>Important Clinical Limitation:</strong> Results use deterministic demonstration data and do NOT represent complete clinical interaction checking. <strong>Absence of an alert never means a combination is safe.</strong>`, "warning", true)}

        <div class="grid sm-cols-2 lg-cols-5 grid-gap-sm">
          ${PRESETS.map((p, idx) => `
            <button type="button" class="selectable-card selectable-card-white" data-ic-preset="${idx}">
              <div class="text-xs fw-600 text-teal flex-row" style="gap:4px;">${UI.icon("sparkles")} Demo Case</div>
              <div class="text-xs fw-700" style="margin-top:4px;">${escapeHtml(p.label)}</div>
              <div class="text-xs text-muted" style="font-size:0.69rem;">${escapeHtml(p.sub)}</div>
            </button>
          `).join("")}
        </div>

        <div class="grid lg-cols-12 grid-gap-lg">
          <div class="card lg-span-5 stack-md">
            <div class="flex-between">
              <h2 class="card-title">Selected Medicines (${selectedItems.length})</h2>
              ${selectedItems.length ? `<button type="button" class="btn btn-ghost btn-sm" style="color:#DC4655;" id="ic-clear">Clear all</button>` : ""}
            </div>
            ${!selectedItems.length
              ? `<div class="sub-box text-xs text-muted" style="text-align:center;padding:22px;">Add two or more medicines below to evaluate combinations.</div>`
              : `<div class="flex-row flex-wrap">
                  ${selectedItems.map((m) => `
                    <div class="med-chip">
                      <div style="line-height:1.2;"><div class="text-xs fw-700">${escapeHtml(m.brandName)}</div><div class="text-xs" style="color:#1D4E89;font-size:0.66rem;">${escapeHtml(m.genericName)}</div></div>
                      <button type="button" class="med-chip-x" data-ic-remove="${m.id}" aria-label="Remove">${UI.icon("x")}</button>
                    </div>
                  `).join("")}
                </div>`}
            <div class="divider-top stack-sm">
              <div class="search-wrap">${UI.icon("search")}<input class="input" id="ic-search" placeholder="Search Indian brand or active ingredient..." value="${escapeHtml(search)}" /></div>
              <div class="stack-xs" style="max-height:340px;overflow-y:auto;padding-right:4px;">
                ${filteredCatalogue.map((m) => `
                  <button type="button" class="selectable-card flex-between" style="padding:10px 12px;" data-ic-add="${m.id}">
                    <div class="min-w-0">
                      <div class="text-xs fw-700 truncate">${escapeHtml(m.brandName)}</div>
                      <div class="text-xs text-muted truncate">${escapeHtml(m.genericName)} • ${escapeHtml(m.strengthLabel)}</div>
                    </div>
                    <span class="kpi-icon kpi-icon-blue" style="width:28px;height:28px;">${UI.icon("plus")}</span>
                  </button>
                `).join("")}
              </div>
            </div>
          </div>

          <div class="lg-span-7 stack-md">
            <div class="flex-between flex-wrap">
              <h2 class="card-title">Simulated Combination Analysis (${results.length})</h2>
              ${UI.badge(`Allergy context: ${escapeHtml(patient.fullName)}`, "neutral")}
            </div>
            ${selectedItems.length < 2 && results.length === 0
              ? UI.emptyState({ iconName: "git-compare-arrows", title: "Add medicines to check combinations", description: "Select at least 2 medicines from the catalogue (or click a demo case above) to evaluate duplicates, interactions, and allergies." })
              : results.length === 0
              ? `<div class="card" style="background:rgba(232,247,240,0.6);border-color:#B6E6D1;">
                   <div class="flex-row" style="align-items:flex-start;">
                     ${UI.icon("check-circle-2")}
                     <div>
                       <div class="text-sm fw-700 text-success">No Known Alert Found in Sample Dataset</div>
                       <p class="text-xs text-success" style="margin:6px 0 0;line-height:1.5;">Among the ${selectedItems.length} selected medicines, our demo catalogue did not trigger any duplicate ingredient, interaction rule, or allergy match for ${escapeHtml(patient.fullName)}. <strong>This does not confirm clinical safety — verify real prescriptions with a pharmacist.</strong></p>
                     </div>
                   </div>
                 </div>`
              : results.map((r) => {
                  const sev = SEVERITY_META[r.severity];
                  const high = r.severity === "critical" || r.severity === "high";
                  return `
                    <div class="card${high ? " alert-card-danger" : ""} stack-sm">
                      <div class="flex-row" style="align-items:flex-start;gap:12px;">
                        <div class="alert-icon-box ${high ? "kpi-icon-red" : "kpi-icon-amber"}">${UI.icon(r.type === "drug_interaction" ? "alert-triangle" : "shield-alert")}</div>
                        <div class="flex-1 min-w-0">
                          <div class="flex-row flex-wrap" style="gap:6px;margin-bottom:5px;">
                            ${UI.badge(sev.label, sev.badgeVariant)}
                            ${UI.badge(r.type.replace(/_/g, " "), "neutral")}
                          </div>
                          <div class="text-sm fw-700">${escapeHtml(r.title)}</div>
                          <p class="text-xs text-sec" style="margin:4px 0 0;">${escapeHtml(r.detail)}</p>
                          <div class="sub-box text-xs" style="margin-top:10px;"><strong>Recommendation:</strong> ${escapeHtml(r.recommendation)}</div>
                          <div class="flex-between text-xs text-muted" style="margin-top:10px;">
                            <span>${escapeHtml(r.sourceLabel)}</span>
                            <a href="#/medicine-guardian" class="link-action">Pharmacist Queue ${UI.icon("arrow-right")}</a>
                          </div>
                        </div>
                      </div>
                    </div>
                  `;
                }).join("")}
          </div>
        </div>
      </div>
    `;
  }

  function bind() {
    document.querySelectorAll("[data-ic-preset]").forEach((btn) => {
      btn.addEventListener("click", () => State.setUi({ interactionSelectedIds: [...PRESETS[Number(btn.dataset.icPreset)].ids] }));
    });
    const loadBtn = document.getElementById("ic-load-patient");
    if (loadBtn) loadBtn.addEventListener("click", () => {
      const p = State.getActivePatient();
      const ids = Array.from(new Set(State.getData().medications.filter((m) => m.patientId === p.id && (m.status === "active" || m.status === "pending_review") && m.catalogueId).map((m) => m.catalogueId)));
      State.setUi({ interactionSelectedIds: ids });
    });
    const clr = document.getElementById("ic-clear");
    if (clr) clr.addEventListener("click", () => State.setUi({ interactionSelectedIds: [] }));
    document.querySelectorAll("[data-ic-add]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const curr = State.getData().ui.interactionSelectedIds || [];
        if (!curr.includes(btn.dataset.icAdd)) State.setUi({ interactionSelectedIds: [...curr, btn.dataset.icAdd] });
      });
    });
    document.querySelectorAll("[data-ic-remove]").forEach((btn) => {
      btn.addEventListener("click", () => {
        State.setUi({ interactionSelectedIds: (State.getData().ui.interactionSelectedIds || []).filter((id) => id !== btn.dataset.icRemove) });
      });
    });
    const searchEl = document.getElementById("ic-search");
    if (searchEl) searchEl.addEventListener("input", () => {
      const pos = searchEl.selectionStart;
      State.setUi({ interactionSearch: searchEl.value });
      const next = document.getElementById("ic-search");
      if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch { /* ignore */ } }
    });
  }

  global.MedGuardPages = global.MedGuardPages || {};
  global.MedGuardPages["/interaction-checker"] = { render, bind, useShell: true };
})(window);
