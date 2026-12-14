/**
 * MEDGUARD 360 — Module 8: Pharmacy Network (#/pharmacies)
 */
(function (global) {
  "use strict";

  const { escapeHtml, formatInr, formatShortDate, REVIEW_STATUS_META } = global.MedGuardUtils;
  const UI = global.MedGuardUI;
  const State = global.MedGuardState;

  let phSearch = "";

  function render() {
    const d = State.getData();
    const mode = d.ui.pharmacyMode || "patient";
    const selId = d.ui.selectedPharmacyId || d.settings.activePharmacyId;
    const selected = d.pharmacies.find((p) => p.id === selId) || d.pharmacies[0];
    const q = phSearch.trim().toLowerCase();

    const matchingPh = !q ? d.pharmacies : d.pharmacies.filter((ph) => {
      if (ph.name.toLowerCase().includes(q) || ph.neighborhood.toLowerCase().includes(q)) return true;
      return ph.inventory.some((inv) => {
        const med = d.catalogue.find((c) => c.id === inv.catalogueId);
        return med && (med.brandName.toLowerCase().includes(q) || med.genericName.toLowerCase().includes(q));
      });
    });

    const invRows = selected.inventory
      .map((inv) => ({ ...inv, med: d.catalogue.find((c) => c.id === inv.catalogueId) }))
      .filter((r) => r.med && (!q || r.med.brandName.toLowerCase().includes(q) || r.med.genericName.toLowerCase().includes(q) || r.batchNumber.toLowerCase().includes(q)));

    const lowStock = selected.inventory.filter((i) => i.status === "low_stock" || i.status === "out_of_stock").length;
    const expiring = selected.inventory.filter((i) => i.status === "expiring_soon").length;
    const pendingQueue = d.pharmacistReviews.filter((r) => r.status === "pending" || r.status === "in_review" || r.status === "clarification_requested");
    const completedCount = d.pharmacistReviews.filter((r) => r.status === "reviewed" || r.status === "dismissed").length;

    return `
      <div class="stack-lg">
        ${UI.sectionHeader({
          title: "Pharmacy Network",
          description: "Patient pharmacy discovery alongside a connected partner pharmacy inventory, expiry tracker, and pharmacist review dashboard.",
          badgeHtml: UI.badge("Sample Bengaluru Locations", "neutral"),
        })}
        ${UI.banner(`Locations, distances, ratings, and inventory quantities are <strong>static seeded demonstration data</strong> — NOT live GPS tracking or real-time pharmacy stock.`, "info", true)}
        ${UI.tabs([
          { id: "patient", label: "Patient Discovery View", count: d.pharmacies.length },
          { id: "dashboard", label: "Pharmacy Partner Dashboard", count: pendingQueue.length },
        ], mode, "data-ph-mode")}

        <div class="search-wrap" style="max-width:420px;">${UI.icon("search")}<input class="input" id="ph-search" placeholder="${mode === "patient" ? "Search pharmacy area or medicine..." : "Filter inventory by brand, ingredient, or batch..."}" value="${escapeHtml(phSearch)}" /></div>

        ${mode === "patient" ? `
          <div class="grid lg-cols-12 grid-gap-lg">
            <div class="lg-span-5 stack-sm">
              ${matchingPh.map((ph) => `
                <button type="button" class="selectable-card selectable-card-white${ph.id === selected.id ? " selected" : ""}" data-ph-select="${ph.id}">
                  <div class="flex-between" style="align-items:flex-start;">
                    <div class="min-w-0">
                      <div class="text-sm fw-700 truncate">${escapeHtml(ph.name)}</div>
                      <div class="text-xs text-muted" style="margin-top:3px;">${escapeHtml(ph.neighborhood)} • ~${ph.distanceKmDemo} km (demo)</div>
                    </div>
                    ${UI.badge(`★ ${ph.ratingDemo}`, "success")}
                  </div>
                  <div class="flex-row flex-wrap text-xs text-sec" style="margin-top:10px;">
                    <span>${escapeHtml(ph.operatingHours)}</span>
                    ${ph.homeDelivery ? UI.badge("Delivery", "teal") : ""}
                    ${UI.badge(`${ph.inventory.length} SKUs`, "neutral")}
                  </div>
                </button>
              `).join("")}
            </div>
            <div class="card lg-span-7 stack-md">
              <div class="flex-between flex-wrap divider-bottom" style="align-items:flex-start;">
                <div>
                  <h2 class="card-title">${escapeHtml(selected.name)}</h2>
                  <div class="text-xs text-muted" style="margin-top:2px;">${escapeHtml(selected.address)}</div>
                  <div class="text-xs text-sec" style="margin-top:6px;">${escapeHtml(selected.phone)} • Lead: ${escapeHtml(selected.leadPharmacist)} • <span class="font-mono">${escapeHtml(selected.licenseDemoCode)}</span></div>
                </div>
                ${UI.badge(selected.isOpen24x7 ? "24×7 Open" : selected.operatingHours, selected.isOpen24x7 ? "success" : "blue")}
              </div>
              <div class="table-wrap">
                <table class="data-table" style="min-width:480px;">
                  <thead><tr><th>Medicine</th><th>Ingredient</th><th>Demo Price</th><th>Availability</th></tr></thead>
                  <tbody>
                    ${invRows.map((r) => `
                      <tr>
                        <td class="fw-700">${escapeHtml(r.med.brandName)}</td>
                        <td class="text-sec">${escapeHtml(r.med.genericName)}</td>
                        <td class="tabular-nums fw-600">${formatInr(r.samplePriceInr)}</td>
                        <td>${UI.badge(r.status === "out_of_stock" ? "Out of stock" : r.status === "low_stock" ? `Low (${r.stockQty})` : r.status === "expiring_soon" ? "In stock (expiring batch)" : `In stock (${r.stockQty})`, r.status === "out_of_stock" ? "danger" : r.status === "low_stock" || r.status === "expiring_soon" ? "warning" : "success")}</td>
                      </tr>
                    `).join("")}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ` : `
          <div class="stack-lg">
            <div class="grid cols-2 lg-cols-4 grid-gap-sm">
              ${UI.kpiCard({ label: "Total Catalog SKUs", value: selected.inventory.length, sublabel: selected.neighborhood, iconName: "package", tone: "blue" })}
              ${UI.kpiCard({ label: "Low / Out of Stock", value: lowStock, sublabel: "Reorder alerts", iconName: "alert-triangle", tone: lowStock ? "amber" : "green" })}
              ${UI.kpiCard({ label: "Expiring < 60 Days", value: expiring, sublabel: "Batch tracking", iconName: "clock", tone: expiring ? "red" : "green" })}
              ${UI.kpiCard({ label: "Reviews Queue", value: `${pendingQueue.length} / ${completedCount}`, sublabel: "Pending / Completed", iconName: "building-2", tone: "teal" })}
            </div>
            <div class="grid lg-cols-12 grid-gap-lg">
              <div class="card lg-span-7 card-flush">
                <div class="card-flush-header"><h3 class="card-title">Inventory &amp; Batch Expiry — ${escapeHtml(selected.leadPharmacist)}</h3></div>
                <div class="table-wrap">
                  <table class="data-table" style="min-width:520px;">
                    <thead><tr><th>Medicine</th><th>Batch</th><th>Qty / Min</th><th>Expiry</th><th>Status</th></tr></thead>
                    <tbody>
                      ${invRows.map((r) => `
                        <tr>
                          <td><div class="fw-700">${escapeHtml(r.med.brandName)}</div><div class="text-xs text-muted">${escapeHtml(r.med.strengthLabel)}</div></td>
                          <td class="font-mono text-xs">${escapeHtml(r.batchNumber)}</td>
                          <td class="tabular-nums">${r.stockQty} / ${r.reorderThreshold}</td>
                          <td class="tabular-nums">${formatShortDate(r.expiryDate)}</td>
                          <td>${UI.badge(r.status.replace(/_/g, " "), r.status === "out_of_stock" ? "danger" : r.status === "low_stock" || r.status === "expiring_soon" ? "warning" : "success")}</td>
                        </tr>
                      `).join("")}
                    </tbody>
                  </table>
                </div>
              </div>
              <div class="card lg-span-5 stack-sm">
                <div class="flex-between"><h3 class="card-title">Pharmacist Queue (${pendingQueue.length})</h3><a href="#/medicine-guardian" class="link-action">Open Full Queue</a></div>
                ${pendingQueue.map((rev) => {
                  const pt = d.patients.find((p) => p.id === rev.patientId);
                  return `<a href="#/medicine-guardian" class="sub-box" style="display:block;"><div class="flex-between" style="gap:6px;"><strong class="text-xs truncate">${escapeHtml(rev.title)}</strong>${UI.badge(REVIEW_STATUS_META[rev.status].label, REVIEW_STATUS_META[rev.status].badgeVariant)}</div><div class="text-xs text-muted" style="margin-top:3px;">${escapeHtml(pt ? pt.fullName : "")} • ${escapeHtml(rev.involvedMedicines.join(", "))}</div></a>`;
                }).join("")}
                <div class="divider-top text-xs text-muted">Completed reviews in session: <strong>${completedCount}</strong></div>
              </div>
            </div>
          </div>
        `}
      </div>
    `;
  }

  function bind() {
    document.querySelectorAll("[data-ph-mode]").forEach((b) => b.addEventListener("click", () => State.setUi({ pharmacyMode: b.dataset.phMode })));
    document.querySelectorAll("[data-ph-select]").forEach((b) => b.addEventListener("click", () => {
      State.setUi({ selectedPharmacyId: b.dataset.phSelect });
      State.updateSettings({ activePharmacyId: b.dataset.phSelect });
    }));
    const s = document.getElementById("ph-search");
    if (s) s.addEventListener("input", () => {
      phSearch = s.value;
      const pos = s.selectionStart;
      global.MedGuardRouter.rerender();
      const next = document.getElementById("ph-search");
      if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch { /* ignore */ } }
    });
  }

  global.MedGuardPages = global.MedGuardPages || {};
  global.MedGuardPages["/pharmacies"] = { render, bind, useShell: true };
})(window);
