/**
 * MEDGUARD 360 — Module 7: Generic Medicine Finder (#/generic-medicines)
 */
(function (global) {
  "use strict";

  const { escapeHtml, formatInr } = global.MedGuardUtils;
  const UI = global.MedGuardUI;
  const State = global.MedGuardState;

  function render() {
    const d = State.getData();
    const patient = State.getActivePatient();
    const search = d.ui.genericSearch ?? "Paracetamol";
    const q = search.trim().toLowerCase();

    const patientMeds = d.medications.filter((m) => m.patientId === patient.id && (m.status === "active" || m.status === "pending_review"));

    const groupMap = new Map();
    for (const med of d.catalogue) {
      if (q && !med.brandName.toLowerCase().includes(q) && !med.genericName.toLowerCase().includes(q) && !med.manufacturer.toLowerCase().includes(q)) continue;
      if (!groupMap.has(med.equivalenceGroupId)) groupMap.set(med.equivalenceGroupId, []);
      groupMap.get(med.equivalenceGroupId).push(med);
    }
    for (const gid of Array.from(groupMap.keys())) {
      const peers = d.catalogue.filter((m) => m.equivalenceGroupId === gid).sort((a, b) => a.pricePerUnitInr - b.pricePerUnitInr);
      groupMap.set(gid, peers);
    }
    const groups = Array.from(groupMap.entries()).sort((a, b) => b[1].length - a[1].length);

    const stockAt = (catId) => d.pharmacies.map((ph) => {
      const inv = ph.inventory.find((i) => i.catalogueId === catId);
      return inv && inv.stockQty > 0 ? ph.neighborhood.split(",")[0] : null;
    }).filter(Boolean);

    const courseFor = (gid) => {
      const match = patientMeds.find((pm) => {
        const c = d.catalogue.find((x) => x.id === pm.catalogueId);
        return c && c.equivalenceGroupId === gid;
      });
      return match && match.durationDays ? { days: match.durationDays, dosesPerDay: Math.max(1, (match.timesOfDay || []).length), brand: match.brandName } : null;
    };

    return `
      <div class="stack-lg">
        ${UI.sectionHeader({
          title: "Generic Medicine Finder",
          description: "Compare same-ingredient, same-strength equivalents verified inside the seeded demo dataset alongside illustrative sample INR pricing.",
          badgeHtml: UI.badge("Illustrative Demo Prices", "warning"),
        })}
        ${UI.banner(`<strong>Pharmacist / Doctor Verification Required:</strong> MEDGUARD 360 <strong>never automatically recommends switching medicines</strong>. Comparisons below display options sharing identical active ingredient, strength, and dosage form in the demo dataset.`, "warning", true)}
        <div class="card">
          <div class="flex-row flex-wrap" style="gap:10px;">
            <div class="search-wrap flex-1" style="min-width:220px;">${UI.icon("search")}<input class="input" id="gm-search" placeholder="Search brand (Crocin, Dolo, Telma, Pan 40) or ingredient..." value="${escapeHtml(search)}" /></div>
            <div class="flex-row flex-wrap">
              ${["Paracetamol", "Telmisartan", "Pantoprazole", "Atorvastatin", "Amoxicillin", ""].map((chip) => `<button type="button" class="chip-btn${search === chip ? " active" : ""}" data-gm-chip="${chip}">${chip || "Show All"}</button>`).join("")}
            </div>
          </div>
        </div>
        <div class="stack-lg">
          ${groups.map(([gid, items]) => {
            const sample = items[0];
            const lowest = items[0].pricePerUnitInr;
            const course = courseFor(gid);
            return `
              <div class="card card-flush">
                <div class="card-flush-header">
                  <div>
                    <div class="flex-row flex-wrap" style="gap:8px;"><h3 class="card-title">${escapeHtml(sample.genericName)} — ${escapeHtml(sample.strengthLabel)} (${escapeHtml(sample.dosageForm)})</h3>${UI.badge("Verified Demo Equivalence", "teal")}</div>
                    <p class="card-subtitle">${escapeHtml(sample.therapeuticClass)} • Group: ${escapeHtml(gid)}${course ? ` • Active Rx: ${escapeHtml(course.brand)} (${course.days}d × ${course.dosesPerDay}/d)` : ""}</p>
                  </div>
                  ${UI.badge(`${items.length} option(s)`, "neutral")}
                </div>
                <div class="table-wrap">
                  <table class="data-table" style="min-width:740px;">
                    <thead><tr><th>Brand / Manufacturer</th><th>Pack Size</th><th>Sample Pack Price*</th><th>Price / Unit*</th><th>Est. Course Cost*</th><th>Demo Pharmacy Stock</th></tr></thead>
                    <tbody>
                      ${items.map((m) => {
                        const phs = stockAt(m.id);
                        const isLow = items.length > 1 && m.pricePerUnitInr === lowest;
                        const courseCost = course ? m.pricePerUnitInr * course.dosesPerDay * course.days : null;
                        return `
                          <tr>
                            <td><div class="flex-row flex-wrap" style="gap:6px;"><strong style="color:#14243A;">${escapeHtml(m.brandName)}</strong>${isLow ? UI.badge("Lowest Demo Unit Price", "success") : ""}</div><div class="text-xs text-muted">${escapeHtml(m.manufacturer)}</div></td>
                            <td>${m.packSize} ${escapeHtml(m.packUnit)}</td>
                            <td class="fw-600 tabular-nums">${formatInr(m.samplePriceInr)}</td>
                            <td class="fw-700 text-teal tabular-nums">${formatInr(m.pricePerUnitInr)} / unit</td>
                            <td class="tabular-nums">${courseCost !== null ? formatInr(courseCost) : "Duration unknown"}</td>
                            <td>${phs.length ? `<span class="text-success fw-600 text-xs">${escapeHtml(phs.slice(0, 2).join(", "))}${phs.length > 2 ? ` +${phs.length - 2}` : ""}</span>` : `<span class="text-muted text-xs">Check partner stock</span>`}</td>
                          </tr>
                        `;
                      }).join("")}
                    </tbody>
                  </table>
                </div>
                <div style="padding:9px 18px;background:#F8FAFD;border-top:1px solid #EEF2F7;" class="text-xs text-muted">*Illustrative demo prices only — ask a registered pharmacist before switching between brands.</div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  function bind() {
    const s = document.getElementById("gm-search");
    if (s) s.addEventListener("input", () => {
      const pos = s.selectionStart;
      State.setUi({ genericSearch: s.value });
      const next = document.getElementById("gm-search");
      if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch { /* ignore */ } }
    });
    document.querySelectorAll("[data-gm-chip]").forEach((b) => b.addEventListener("click", () => State.setUi({ genericSearch: b.dataset.gmChip })));
  }

  global.MedGuardPages = global.MedGuardPages || {};
  global.MedGuardPages["/generic-medicines"] = { render, bind, useShell: true };
})(window);
