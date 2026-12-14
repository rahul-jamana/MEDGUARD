/**
 * MEDGUARD 360 — Module 9: Diagnostic & Lab Connect (#/diagnostics)
 */
(function (global) {
  "use strict";

  const { escapeHtml, formatShortDate, getTodayIso } = global.MedGuardUtils;
  const UI = global.MedGuardUI;
  const State = global.MedGuardState;

  function render() {
    const d = State.getData();
    const p = State.getActivePatient();
    const scopeAll = Boolean(d.ui.diagnosticsScopeAll);
    const cat = d.ui.diagnosticsCategory || "ALL";
    const search = d.ui.diagnosticsSearch || "";
    const q = search.trim().toLowerCase();

    const filtered = d.diagnostics
      .filter((r) => (scopeAll ? true : r.patientId === p.id))
      .filter((r) => cat === "ALL" || r.category === cat)
      .filter((r) => !q || r.testName.toLowerCase().includes(q) || r.labName.toLowerCase().includes(q) || r.category.toLowerCase().includes(q))
      .sort((a, b) => b.testDate.localeCompare(a.testDate));

    return `
      <div class="stack-lg">
        ${UI.sectionHeader({
          title: "Diagnostic & Lab Connect",
          description: "Track lab orders, upload local test reports, view parameter reference intervals, and manage physician review status across the family.",
          actionsHtml: `<button type="button" class="btn btn-primary btn-sm" id="dx-add-btn">${UI.icon("plus")} Add Test / Upload Report</button>`,
        })}
        ${UI.banner(`Sample laboratory values are illustrative demo data only. MEDGUARD 360 does <strong>not</strong> generate medical diagnoses from lab reports.`, "info", true)}

        <div class="flex-between flex-wrap" style="gap:10px;">
          <div class="flex-row flex-wrap" style="flex:1;min-width:220px;">
            <div class="search-wrap" style="max-width:290px;">${UI.icon("search")}<input class="input" id="dx-search" placeholder="Search CBC, HbA1c, Lipid, Thyroid..." value="${escapeHtml(search)}" /></div>
            <select class="select" id="dx-cat" style="width:180px;">
              ${["ALL", "CBC", "Blood Glucose", "HbA1c", "Lipid Profile", "Thyroid Profile", "Vitamin D", "Kidney Function", "Imaging", "Other"].map((c) => `<option value="${c}"${cat === c ? " selected" : ""}>${c === "ALL" ? "All Categories" : c}</option>`).join("")}
            </select>
          </div>
          <div class="flex-row">
            <button type="button" class="btn btn-sm ${!scopeAll ? "btn-secondary" : "btn-outline"}" id="dx-scope-one">${escapeHtml(p.fullName.split(" ")[0])} Only</button>
            <button type="button" class="btn btn-sm ${scopeAll ? "btn-secondary" : "btn-outline"}" id="dx-scope-all">All Family (${d.diagnostics.length})</button>
          </div>
        </div>

        <div class="card">
          <h2 class="card-title" style="margin-bottom:10px;">Diagnostic Panels Tracked Across Seeded Family Records</h2>
          <div class="chart-box chart-box-sm"><canvas id="dx-chart"></canvas></div>
        </div>

        <div class="grid md-cols-2 grid-gap-lg">
          ${filtered.map((lab) => {
            const pt = d.patients.find((x) => x.id === lab.patientId);
            return `
              <div class="card stack-sm" style="display:flex;flex-direction:column;justify-content:space-between;">
                <div class="stack-sm">
                  <div class="flex-between" style="align-items:flex-start;">
                    <div>
                      <div class="flex-row flex-wrap" style="gap:6px;margin-bottom:5px;">
                        ${UI.badge(escapeHtml(lab.category), "teal")}
                        ${scopeAll && pt ? UI.badge(escapeHtml(pt.fullName), "neutral") : ""}
                        ${UI.badge(lab.status.replace(/_/g, " "), lab.doctorReviewStatus === "reviewed" ? "success" : lab.doctorReviewStatus === "follow_up_requested" ? "warning" : "blue")}
                      </div>
                      <h3 style="margin:0;font-size:0.9rem;">${escapeHtml(lab.testName)}</h3>
                      <div class="text-xs text-muted">${escapeHtml(lab.labName)} • ${formatShortDate(lab.testDate)} • ${escapeHtml(lab.doctorNameSnapshot)}</div>
                    </div>
                  </div>
                  <p class="text-xs text-sec" style="margin:0;">${escapeHtml(lab.summaryNote)}</p>
                  ${lab.parameters && lab.parameters.length ? `
                    <div class="sub-box" style="padding:0;overflow:hidden;">
                      ${lab.parameters.map((param, idx) => `
                        <div class="flex-between text-xs" style="padding:8px 11px;${idx > 0 ? "border-top:1px solid #EEF2F7;" : ""}">
                          <span class="fw-600">${escapeHtml(param.name)}</span>
                          <div class="flex-row" style="gap:8px;">
                            <strong class="tabular-nums">${escapeHtml(param.value)} ${escapeHtml(param.unit)}</strong>
                            ${UI.badge(param.flag, param.flag === "normal" ? "success" : param.flag === "borderline" ? "warning" : "danger")}
                          </div>
                        </div>
                      `).join("")}
                    </div>
                  ` : ""}
                </div>
                <div class="flex-between divider-top">
                  <span class="text-xs text-muted">Doctor review: <strong style="color:#14243A;text-transform:capitalize;">${escapeHtml(lab.doctorReviewStatus.replace(/_/g, " "))}</strong></span>
                  <div class="flex-row" style="gap:6px;">
                    <button type="button" class="btn btn-outline btn-sm" data-dx-view="${lab.id}">${UI.icon("eye")} View</button>
                    ${lab.doctorReviewStatus !== "reviewed" ? `<button type="button" class="btn btn-teal btn-sm" data-dx-review="${lab.id}">${UI.icon("check-circle-2")} Reviewed</button>` : ""}
                  </div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  function openAddModal() {
    UI.openModal({
      title: "Add Laboratory Test / Upload Report",
      bodyHtml: `
        <form id="dx-form" class="stack-sm">
          <div><label class="label">Test Name *</label><input class="input" id="dxf-name" required placeholder="e.g., Fasting Blood Glucose" /></div>
          <div class="grid sm-cols-2 grid-gap-sm">
            <div><label class="label">Category</label><select class="select" id="dxf-cat"><option>CBC</option><option selected>Blood Glucose</option><option>HbA1c</option><option>Lipid Profile</option><option>Thyroid Profile</option><option>Vitamin D</option><option>Kidney Function</option><option>Imaging</option><option>Other</option></select></div>
            <div><label class="label">Status</label><select class="select" id="dxf-status"><option value="completed">Completed</option><option value="scheduled">Scheduled Reminder</option><option value="awaiting_report">Awaiting Report</option><option value="doctor_reviewed">Doctor Reviewed</option></select></div>
            <div><label class="label">Lab Name *</label><input class="input" id="dxf-lab" required value="VedaHealth Labs, Indiranagar (Demo)" /></div>
            <div><label class="label">Ordering Doctor *</label><input class="input" id="dxf-doc" required value="Dr. Arvind Mehta" /></div>
            <div><label class="label">Test Date *</label><input class="input" type="date" id="dxf-date" required value="${getTodayIso()}" /></div>
            <div><label class="label">Attach Local File</label><input class="file-input" type="file" id="dxf-file" accept="image/*,application/pdf" /></div>
          </div>
          <div><label class="label">Summary Note *</label><textarea class="textarea" id="dxf-note" required rows="2" placeholder="Brief note (no automated diagnosis)..."></textarea></div>
          <div class="modal-footer"><button type="button" class="btn btn-outline" id="dxf-cancel">Cancel</button><button type="submit" class="btn btn-primary">${UI.icon("upload")} Save Report</button></div>
        </form>
      `,
      onMount(body) {
        body.querySelector("#dxf-cancel").addEventListener("click", UI.closeModal);
        body.querySelector("#dx-form").addEventListener("submit", (e) => {
          e.preventDefault();
          const f = body.querySelector("#dxf-file").files[0] || null;
          const st = body.querySelector("#dxf-status").value;
          State.addDiagnosticReport({
            testName: body.querySelector("#dxf-name").value.trim(),
            category: body.querySelector("#dxf-cat").value,
            status: st,
            labName: body.querySelector("#dxf-lab").value.trim(),
            doctorNameSnapshot: body.querySelector("#dxf-doc").value.trim(),
            testDate: body.querySelector("#dxf-date").value,
            summaryNote: body.querySelector("#dxf-note").value.trim(),
            parameters: [],
            doctorReviewStatus: st === "doctor_reviewed" ? "reviewed" : "pending",
            fileName: f ? f.name : undefined,
            fileUrl: f ? URL.createObjectURL(f) : undefined,
            mimeType: f ? f.type : undefined,
          });
          UI.closeModal();
        });
      },
    });
  }

  function bind() {
    const add = document.getElementById("dx-add-btn");
    if (add) add.addEventListener("click", openAddModal);
    const s = document.getElementById("dx-search");
    if (s) s.addEventListener("input", () => {
      const pos = s.selectionStart;
      State.setUi({ diagnosticsSearch: s.value });
      const next = document.getElementById("dx-search");
      if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch { /* ignore */ } }
    });
    const cat = document.getElementById("dx-cat");
    if (cat) cat.addEventListener("change", () => State.setUi({ diagnosticsCategory: cat.value }));
    const sc1 = document.getElementById("dx-scope-one");
    const scA = document.getElementById("dx-scope-all");
    if (sc1) sc1.addEventListener("click", () => State.setUi({ diagnosticsScopeAll: false }));
    if (scA) scA.addEventListener("click", () => State.setUi({ diagnosticsScopeAll: true }));
    document.querySelectorAll("[data-dx-review]").forEach((b) => b.addEventListener("click", () => State.updateDiagnosticReviewStatus(b.dataset.dxReview, "reviewed")));
    document.querySelectorAll("[data-dx-view]").forEach((b) => b.addEventListener("click", () => {
      const lab = State.getData().diagnostics.find((x) => x.id === b.dataset.dxView);
      if (!lab) return;
      UI.openModal({
        title: lab.testName,
        subtitle: `${lab.labName} • ${formatShortDate(lab.testDate)}`,
        size: "lg",
        bodyHtml: `<div class="stack-md">
          <p class="text-sm text-sec" style="margin:0;">${escapeHtml(lab.summaryNote)}</p>
          ${lab.fileUrl ? (lab.mimeType && lab.mimeType.startsWith("image/") ? `<img src="${lab.fileUrl}" alt="${escapeHtml(lab.testName)}" style="max-height:380px;margin:0 auto;border-radius:12px;" />` : `<iframe src="${lab.fileUrl}" style="width:100%;height:360px;border:1px solid #E2E8F0;border-radius:12px;"></iframe>`) : ""}
          ${lab.parameters && lab.parameters.length ? `<div class="table-wrap"><table class="data-table"><thead><tr><th>Parameter</th><th>Value</th><th>Reference Interval</th><th>Flag</th></tr></thead><tbody>${lab.parameters.map((pr) => `<tr><td class="fw-600">${escapeHtml(pr.name)}</td><td class="fw-700 tabular-nums">${escapeHtml(pr.value)} ${escapeHtml(pr.unit)}</td><td class="text-muted">${escapeHtml(pr.referenceRange)}</td><td>${UI.badge(pr.flag, pr.flag === "normal" ? "success" : pr.flag === "borderline" ? "warning" : "danger")}</td></tr>`).join("")}</tbody></table></div>` : ""}
          <div class="text-xs text-muted">Simulated demo data only — review with ${escapeHtml(lab.doctorNameSnapshot)}.</div>
        </div>`,
      });
    }));

    // Chart.js Category Distribution
    const counts = new Map();
    State.getData().diagnostics.forEach((lab) => counts.set(lab.category, (counts.get(lab.category) || 0) + 1));
    UI.createChart("dx-chart", {
      type: "bar",
      data: {
        labels: Array.from(counts.keys()),
        datasets: [{ label: "Reports", data: Array.from(counts.values()), backgroundColor: "#1463D9", borderRadius: 6, maxBarThickness: 42 }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { x: { grid: { display: false }, ticks: { color: "#64748B", font: { size: 10.5 } } }, y: { beginAtZero: true, ticks: { stepSize: 1, color: "#64748B", font: { size: 10.5 } }, grid: { color: "#E8EEF5" } } },
      },
    });
  }

  global.MedGuardPages = global.MedGuardPages || {};
  global.MedGuardPages["/diagnostics"] = { render, bind, useShell: true };
})(window);
