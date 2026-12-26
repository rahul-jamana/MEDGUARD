/**
 * MEDGUARD 360 — Module 2: Medicine Guardian (#/medicine-guardian)
 */
(function (global) {
  "use strict";

  const { copyToClipboard, escapeHtml, formatCaregiverSummaryText, formatDateTime, formatShortDate, REVIEW_STATUS_META, SEVERITY_META } = global.MedGuardUtils;
  const UI = global.MedGuardUI;
  const State = global.MedGuardState;
  const S = global.MedGuardServices;
  const Notify = global.MedGuardNotify;

  function openReviewActionModal(review, targetStatus) {
    const cfgMap = {
      reviewed: { title: "Mark Alert Reviewed", def: "Verified active ingredients and advised patient to follow a single reconciled plan." },
      clarification_requested: { title: "Request Prescriber / Patient Clarification", def: "Please confirm with the prescribing doctor whether both brands are intended concurrently." },
      dismissed: { title: "Dismiss Alert with Reason", def: "Confirmed brands are not being taken simultaneously; previous pack completed." },
    };
    const cfg = cfgMap[targetStatus] || cfgMap.reviewed;
    UI.openModal({
      title: cfg.title,
      subtitle: review.title,
      size: "sm",
      bodyHtml: `
        <form id="rev-action-form" class="stack-sm">
          <div>
            <label class="label" for="rev-note-ta">Documented Reason / Pharmacist Note *</label>
            <textarea class="textarea" id="rev-note-ta" rows="4" required>${escapeHtml(cfg.def)}</textarea>
          </div>
          <p class="text-xs text-muted" style="margin:0;">Recorded in the review audit trail and updates the dashboard &amp; safety PDF immediately.</p>
          <div class="modal-footer">
            <button type="button" class="btn btn-outline" id="rev-cancel">Cancel</button>
            <button type="submit" class="btn btn-primary">Confirm Decision</button>
          </div>
        </form>
      `,
      onMount(body) {
        body.querySelector("#rev-cancel").addEventListener("click", UI.closeModal);
        body.querySelector("#rev-action-form").addEventListener("submit", (e) => {
          e.preventDefault();
          const note = body.querySelector("#rev-note-ta").value.trim();
          if (note.length < 4) { Notify.error("Please enter at least 4 characters."); return; }
          const d = State.getData();
          const ph = d.pharmacies.find((p) => p.id === d.settings.activePharmacyId);
          State.updateReviewStatus(review.id, targetStatus, note, ph ? ph.leadPharmacist : undefined);
          UI.closeModal();
        });
      },
    });
  }

  function render() {
    const d = State.getData();
    const patient = State.getActivePatient();
    const alerts = State.getActivePatientAlerts();
    const tab = d.ui.guardianTab || "alerts";
    const scopeAll = Boolean(d.ui.guardianScopeAll);

    const patientMeds = d.medications.filter((m) => m.patientId === patient.id);
    const activeMeds = patientMeds.filter((m) => m.status === "active" || m.status === "pending_review");
    const reviews = d.pharmacistReviews.filter((r) => (scopeAll ? true : r.patientId === patient.id));
    const unresolved = alerts.filter((a) => a.reviewStatus !== "reviewed" && a.reviewStatus !== "dismissed").length;

    let bodyMarkup = "";

    if (tab === "alerts") {
      const loads = S.calculateCumulativeIngredientLoad(patient.id, d.medications).filter((l) => l.isMultiBrand || l.referenceMaxMg);
      const loadPanel = loads.length ? `
        <div class="card stack-sm">
          <div class="flex-between flex-wrap">
            <div>
              <h3 class="card-title flex-row">${UI.icon("gauge")} Cumulative Scheduled Daily Active-Ingredient Load</h3>
              <p class="card-subtitle">Automatically sums scheduled mg/day across all prescriptions for ${escapeHtml(patient.fullName)} (excludes unlogged SOS tablets)</p>
            </div>
            ${UI.badge("Decision-Support Calculation", "blue")}
          </div>
          <div class="grid md-cols-2 grid-gap-sm">
            ${loads.map((l) => {
              const pct = l.pctOfRef !== null ? Math.min(100, l.pctOfRef) : 40;
              const isHigh = l.isMultiBrand || (l.pctOfRef !== null && l.pctOfRef >= 65);
              return `
                <div class="${l.isMultiBrand ? "sub-box-danger" : "sub-box"} stack-xs">
                  <div class="flex-between">
                    <strong class="text-sm">${escapeHtml(l.ingredientName)}</strong>
                    <strong class="tabular-nums text-sm">${l.totalDailyMg.toLocaleString("en-IN")} ${escapeHtml(l.unit)}/day${l.referenceMaxMg ? ` / ${l.referenceMaxMg.toLocaleString("en-IN")} ref` : ""}</strong>
                  </div>
                  <div class="dose-meter-track"><div class="dose-meter-fill${isHigh ? " high" : ""}" style="width:${pct}%;"></div></div>
                  <div class="text-xs" style="opacity:0.9;">
                    ${l.contributors.map((c) => `${escapeHtml(c.brandName)} (${c.dosesPerDay}×${c.unitStrengthMg}${escapeHtml(l.unit)} = ${c.dailyMg}${escapeHtml(l.unit)})`).join(" + ")}
                  </div>
                  ${l.referenceNote ? `<div class="text-xs" style="font-size:0.67rem;opacity:0.85;">${escapeHtml(l.referenceNote)}</div>` : ""}
                </div>
              `;
            }).join("")}
          </div>
        </div>
      ` : "";

      bodyMarkup = alerts.length === 0
        ? loadPanel + UI.emptyState({
            iconName: "shield-check",
            title: `No known alerts in the sample dataset for ${patient.fullName}`,
            description: "Deterministic demo rules did not detect duplicate ingredients, sample interactions, allergy matches, or missing data. Absence of a demo alert does not guarantee clinical safety.",
            actionHtml: `<a href="#/prescription-scanner" class="btn btn-outline btn-sm">${UI.icon("scan-line")} Scan a Prescription to Test</a>`,
          })
        : `<div class="stack-md">
            ${loadPanel}
            ${alerts.map((a) => {
              const sev = SEVERITY_META[a.severity];
              const revMeta = REVIEW_STATUS_META[a.reviewStatus];
              const resolved = a.reviewStatus === "reviewed" || a.reviewStatus === "dismissed";
              const isDup = a.type === "duplicate_ingredient";
              const iconBg = resolved ? "kpi-icon-green" : isDup || a.type === "allergy_warning" ? "kpi-icon-red" : a.type === "drug_interaction" ? "kpi-icon-amber" : "kpi-icon-slate";
              return `
                <div class="card${resolved ? " alert-card-resolved" : isDup || a.type === "allergy_warning" ? " alert-card-danger" : ""}">
                  <div class="flex-row" style="align-items:flex-start;gap:12px;">
                    <div class="alert-icon-box ${iconBg}">${UI.icon(resolved ? "check-circle-2" : isDup ? "shield-alert" : "alert-triangle")}</div>
                    <div class="flex-1 min-w-0">
                      <div class="flex-row flex-wrap" style="margin-bottom:6px;gap:6px;">
                        ${UI.badge(`<span class="badge-dot" style="background:${sev.dotColor};"></span>${sev.label}`, sev.badgeVariant)}
                        ${UI.badge(revMeta.label, revMeta.badgeVariant)}
                        ${UI.badge(a.type.replace(/_/g, " "), "neutral")}
                      </div>
                      <h3 style="margin:0;font-size:1rem;">${escapeHtml(a.title)}</h3>
                      <p class="text-sm text-sec" style="margin:3px 0 0;font-weight:500;">${escapeHtml(a.summary)}</p>
                    </div>
                  </div>

                  <div class="grid sm-cols-2 lg-cols-3 grid-gap-sm" style="margin-top:14px;">
                    ${a.involvedMedicationIds.map((mid, idx) => {
                      const m = patientMeds.find((x) => x.id === mid);
                      return `
                        <div class="sub-box">
                          <div class="text-xs fw-600 text-muted">MEDICINE ${idx + 1}${m && m.prescriptionId ? ` • ${escapeHtml(m.prescriptionId)}` : ""}</div>
                          <div class="text-sm fw-700" style="margin-top:3px;">${escapeHtml(m ? m.brandName : a.involvedBrandNames[idx])}</div>
                          <div class="text-xs text-teal fw-600">${escapeHtml(m ? (m.activeIngredients || []).map((i) => `${i.name}${i.strengthMg ? ` ${i.strengthMg} ${i.unit}` : ""}`).join(" + ") : "See profile")}</div>
                          ${m ? `<div class="text-xs text-muted" style="margin-top:3px;">Prescriber: ${escapeHtml(m.prescribingDoctorName)}</div>` : ""}
                        </div>
                      `;
                    }).join("")}
                    ${a.sharedIngredient ? `
                      <div class="sub-box-danger" style="display:flex;flex-direction:column;justify-content:center;">
                        <div class="text-xs fw-700">SHARED ACTIVE INGREDIENT</div>
                        <div style="font-size:1.05rem;font-weight:800;margin-top:2px;">${escapeHtml(a.sharedIngredient)}</div>
                        <div class="text-xs" style="margin-top:2px;">Doctors: ${escapeHtml(a.sourceDoctors.join(" • "))}</div>
                      </div>
                    ` : ""}
                  </div>

                  <div class="grid md-cols-2 grid-gap-sm" style="margin-top:12px;">
                    <div class="sub-box text-xs"><div class="fw-700" style="margin-bottom:4px;">Why this requires professional review</div><div class="text-sec">${escapeHtml(a.whyReviewNeeded)}</div></div>
                    <div class="sub-box-blue text-xs"><div class="fw-700" style="margin-bottom:4px;">Recommended workflow step</div><div>${escapeHtml(a.recommendation)}</div></div>
                  </div>

                  <div class="flex-between flex-wrap divider-top" style="gap:10px;">
                    <span class="text-xs text-muted">Source: ${escapeHtml(a.sourceLabel)}</span>
                    <div class="flex-row flex-wrap">
                      ${!a.reviewId ? `<button type="button" class="btn btn-secondary btn-sm" data-send-review="${escapeHtml(a.id)}">${UI.icon("send")} Send for Review</button>` : ""}
                      <button type="button" class="btn btn-teal btn-sm" data-alert-action="reviewed" data-alert-id="${escapeHtml(a.id)}">${UI.icon("user-check")} Mark Reviewed</button>
                      <button type="button" class="btn btn-outline btn-sm" data-alert-action="clarification_requested" data-alert-id="${escapeHtml(a.id)}">${UI.icon("message-square-warning")} Request Clarification</button>
                      <button type="button" class="btn btn-ghost btn-sm" data-alert-action="dismissed" data-alert-id="${escapeHtml(a.id)}">${UI.icon("x-circle")} Dismiss</button>
                    </div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>`;
    } else if (tab === "meds") {
      bodyMarkup = `
        <div class="card card-flush">
          <div class="card-flush-header">
            <div><h2 class="card-title">Consolidated Medication Profile (${patientMeds.length})</h2><p class="card-subtitle">All medicines across multiple prescribing doctors for ${escapeHtml(patient.fullName)}</p></div>
            <button type="button" class="btn btn-primary btn-sm" id="mg-add-med-2">${UI.icon("plus")} Add Medicine</button>
          </div>
          <div class="table-wrap">
            <table class="data-table" style="min-width:820px;">
              <thead><tr><th>Brand / Generic</th><th>Active Ingredient(s)</th><th>Strength / Form</th><th>Prescriber</th><th>Frequency</th><th>Start – End</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                ${patientMeds.map((m) => `
                  <tr>
                    <td><div class="fw-700" style="color:#14243A;">${escapeHtml(m.brandName)}</div><div class="text-xs text-muted">${escapeHtml(m.genericName)}</div></td>
                    <td><div class="flex-row flex-wrap" style="gap:4px;">${(m.activeIngredients || []).map((i) => UI.badge(escapeHtml(i.name), "teal")).join("")}</div></td>
                    <td><div class="fw-600">${escapeHtml(m.strengthLabel)}</div><div class="text-xs text-muted">${escapeHtml(m.dosageForm)}</div></td>
                    <td><div class="fw-600">${escapeHtml(m.prescribingDoctorName)}</div><div class="text-xs text-muted">${escapeHtml(m.prescriptionId || m.source)}</div></td>
                    <td style="max-width:180px;">${escapeHtml(m.frequencyLabel)}</td>
                    <td class="tabular-nums"><div>${formatShortDate(m.startDate)}</div><div class="text-xs text-muted">to ${m.endDate ? formatShortDate(m.endDate) : "Ongoing"}</div></td>
                    <td>${UI.badge(m.status.replace(/_/g, " "), m.status === "active" ? "success" : m.status === "pending_review" ? "warning" : "neutral")}</td>
                    <td><button type="button" class="btn btn-ghost btn-icon" data-del-med="${m.id}" title="Remove">${UI.icon("trash-2")}</button></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (tab === "reviews") {
      bodyMarkup = `
        <div class="stack-md">
          <div class="flex-between flex-wrap">
            <span class="text-xs text-sec">Human pharmacist verification workflow separated cleanly from automated detection.</span>
            <div class="flex-row">
              <button type="button" class="btn btn-sm ${!scopeAll ? "btn-secondary" : "btn-outline"}" id="scope-active-btn">${escapeHtml(patient.fullName)}</button>
              <button type="button" class="btn btn-sm ${scopeAll ? "btn-secondary" : "btn-outline"}" id="scope-all-btn">All Family (${d.pharmacistReviews.length})</button>
            </div>
          </div>
          ${reviews.length === 0
            ? UI.emptyState({ iconName: "clipboard-check", title: "No pharmacist reviews logged", description: "Send any safety flag from the alerts tab to populate the review queue." })
            : reviews.map((rev) => {
                const p = d.patients.find((x) => x.id === rev.patientId);
                const meta = REVIEW_STATUS_META[rev.status];
                return `
                  <div class="card stack-sm">
                    <div class="flex-between flex-wrap" style="align-items:flex-start;">
                      <div class="min-w-0">
                        <div class="flex-row flex-wrap" style="gap:6px;margin-bottom:5px;">
                          <span class="font-mono text-xs text-muted fw-600">${escapeHtml(rev.id)}</span>
                          ${UI.badge(meta.label, meta.badgeVariant)}
                          ${UI.badge(rev.priority, rev.priority === "urgent" ? "danger" : rev.priority === "standard" ? "warning" : "neutral")}
                          ${scopeAll && p ? UI.badge(escapeHtml(p.fullName), "blue") : ""}
                        </div>
                        <div class="text-sm fw-700">${escapeHtml(rev.title)}</div>
                        <div class="text-xs text-sec" style="margin-top:2px;">${escapeHtml(rev.summary)}</div>
                      </div>
                      <div class="text-xs text-muted" style="text-align:right;">
                        <div class="fw-600" style="color:#334155;">${escapeHtml(rev.pharmacistName)}</div>
                        <div>Updated ${formatDateTime(rev.updatedAt)}</div>
                      </div>
                    </div>
                    ${(rev.resolutionNote || rev.clarificationQuestion || rev.reason) ? `<div class="sub-box text-xs"><strong>Latest Pharmacist Note:</strong> ${escapeHtml(rev.resolutionNote || rev.clarificationQuestion || rev.reason)}</div>` : ""}
                    <div class="divider-top">
                      <div class="text-xs fw-700 text-muted" style="text-transform:uppercase;letter-spacing:0.04em;margin-bottom:6px;">Audit Trail</div>
                      <div class="stack-xs">
                        ${rev.actionHistory.map((h) => `<div class="text-xs text-sec"><strong>${escapeHtml(h.action)}</strong> by ${escapeHtml(h.actor)} <span class="text-muted">(${formatDateTime(h.timestamp)})</span> — ${escapeHtml(h.note)}</div>`).join("")}
                      </div>
                    </div>
                    <div class="flex-row flex-wrap divider-top">
                      <button type="button" class="btn btn-teal btn-sm" data-rev-action="reviewed" data-rev-id="${rev.id}">${UI.icon("user-check")} Mark Reviewed</button>
                      <button type="button" class="btn btn-outline btn-sm" data-rev-action="clarification_requested" data-rev-id="${rev.id}">${UI.icon("message-square-warning")} Request Clarification</button>
                      <button type="button" class="btn btn-ghost btn-sm" data-rev-action="dismissed" data-rev-id="${rev.id}">${UI.icon("x-circle")} Dismiss with Reason</button>
                    </div>
                  </div>
                `;
              }).join("")}
        </div>
      `;
    } else {
      const algAlerts = alerts.filter((a) => a.type === "allergy_warning");
      bodyMarkup = `
        <div class="grid lg-cols-2 grid-gap-lg">
          <div class="card stack-sm">
            <h3 class="card-title">Recorded Allergies — ${escapeHtml(patient.fullName)}</h3>
            ${patient.allergies.length === 0
              ? `<p class="text-sm text-muted">No known allergies documented in this demo profile.</p>`
              : patient.allergies.map((a) => `
                  <div class="sub-box">
                    <div class="flex-between"><strong>${escapeHtml(a.substance)}</strong>${UI.badge(a.severity, a.severity === "severe" ? "danger" : "warning")}</div>
                    <div class="text-xs text-sec" style="margin-top:4px;">Reaction: ${escapeHtml(a.reaction)}</div>
                    <div class="text-xs text-muted" style="margin-top:3px;">Keywords: ${escapeHtml((a.classKeywords || []).join(", "))} • Recorded ${formatShortDate(a.recordedDate)}</div>
                  </div>
                `).join("")}
          </div>
          <div class="card stack-sm">
            <h3 class="card-title">Active Ingredient Cross-Check Result</h3>
            ${algAlerts.length === 0
              ? `<div class="sub-box-success text-xs">No active medicine matched documented drug-allergy keywords in our demo catalogue. Always verify allergies manually.</div>`
              : algAlerts.map((a) => `
                  <div class="sub-box-danger stack-sm">
                    <div class="text-sm fw-700">${escapeHtml(a.title)}</div>
                    <div class="text-xs">${escapeHtml(a.detail)}</div>
                    <div><button type="button" class="btn btn-danger btn-sm" data-alert-action="clarification_requested" data-alert-id="${escapeHtml(a.id)}">Hold &amp; Request Clarification</button></div>
                  </div>
                `).join("")}
          </div>
        </div>
      `;
    }

    return `
      <div class="stack-lg">
        ${UI.sectionHeader({
          title: "Medicine Guardian",
          description: `Consolidated safety engine for ${patient.fullName}. Detects shared active ingredients, simulated interaction rules, allergy conflicts, and missing data across multiple doctors.`,
          badgeHtml: unresolved > 0 ? UI.badge(`${unresolved} Unresolved Flag(s)`, "danger") : UI.badge("0 Active Demo Flags", "success"),
          actionsHtml: `
            <button type="button" class="btn btn-outline btn-sm" id="mg-copy-summary">${UI.icon("copy")} Copy Summary</button>
            <button type="button" class="btn btn-outline btn-sm" id="mg-export-pdf">${UI.icon("file-down")} Export Safety PDF</button>
            <a href="#/prescription-scanner" class="btn btn-teal btn-sm">${UI.icon("scan-line")} Scan Another Rx</a>
            <button type="button" class="btn btn-primary btn-sm" id="mg-add-med">${UI.icon("plus")} Add Medicine</button>
          `,
        })}
        ${UI.banner(`<strong>Simulated Decision-Support Prototype:</strong> Automated flags below are deterministic sample rules built for hackathon demonstration — NOT clinically validated. Do not stop, change, or substitute any medicine without professional confirmation.`, "warning")}
        ${UI.tabs([
          { id: "alerts", label: "Safety Alerts & Duplicates", count: alerts.length },
          { id: "meds", label: "Consolidated Medications", count: activeMeds.length },
          { id: "reviews", label: "Pharmacist Review Queue", count: reviews.length },
          { id: "allergies", label: "Allergy Cross-Check", count: patient.allergies.length },
        ], tab, "data-mg-tab")}
        ${bodyMarkup}
      </div>
    `;
  }

  function bind() {
    document.querySelectorAll("[data-mg-tab]").forEach((btn) => {
      btn.addEventListener("click", () => State.setUi({ guardianTab: btn.dataset.mgTab }));
    });
    const add1 = document.getElementById("mg-add-med");
    const add2 = document.getElementById("mg-add-med-2");
    if (add1) add1.addEventListener("click", UI.openAddMedicationModal);
    if (add2) add2.addEventListener("click", UI.openAddMedicationModal);

    const exportBtn = document.getElementById("mg-export-pdf");
    if (exportBtn) exportBtn.addEventListener("click", () => {
      const ok = S.exportSafetyReportPdf({
        patient: State.getActivePatient(),
        medications: State.getData().medications,
        alerts: State.getActivePatientAlerts(),
        reviews: State.getData().pharmacistReviews,
      });
      if (ok) Notify.success("Downloaded consolidated Medicine Safety Report PDF.");
    });

    const copyBtn = document.getElementById("mg-copy-summary");
    if (copyBtn) copyBtn.addEventListener("click", async () => {
      const txt = formatCaregiverSummaryText(State.getActivePatient(), State.getData().medications, State.getActivePatientAlerts());
      const ok = await copyToClipboard(txt);
      if (ok) Notify.success("Reconciled summary copied to clipboard!", "Ready to paste in teleconsultation or caregiver chat.");
      else Notify.error("Clipboard copy blocked by browser.");
    });

    document.querySelectorAll("[data-send-review]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const alert = State.getActivePatientAlerts().find((a) => a.id === btn.dataset.sendReview);
        if (alert) State.sendAlertForReview(alert);
      });
    });

    document.querySelectorAll("[data-alert-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const alert = State.getActivePatientAlerts().find((a) => a.id === btn.dataset.alertId);
        if (!alert) return;
        let rev = State.getData().pharmacistReviews.find((r) => r.alertId === alert.id && r.patientId === alert.patientId);
        if (!rev) rev = State.sendAlertForReview(alert);
        openReviewActionModal(rev, btn.dataset.alertAction);
      });
    });

    document.querySelectorAll("[data-rev-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rev = State.getData().pharmacistReviews.find((r) => r.id === btn.dataset.revId);
        if (rev) openReviewActionModal(rev, btn.dataset.revAction);
      });
    });

    document.querySelectorAll("[data-del-med]").forEach((btn) => {
      btn.addEventListener("click", () => State.removeMedication(btn.dataset.delMed));
    });

    const scopeA = document.getElementById("scope-active-btn");
    const scopeAll = document.getElementById("scope-all-btn");
    if (scopeA) scopeA.addEventListener("click", () => State.setUi({ guardianScopeAll: false }));
    if (scopeAll) scopeAll.addEventListener("click", () => State.setUi({ guardianScopeAll: true }));
  }

  global.MedGuardPages = global.MedGuardPages || {};
  global.MedGuardPages["/medicine-guardian"] = { render, bind, useShell: true };
})(window);
