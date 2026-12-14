/**
 * MEDGUARD 360 — Module 11: Hospital & Discharge Care (#/discharge-care)
 */
(function (global) {
  "use strict";

  const { escapeHtml, formatDateTime, formatShortDate } = global.MedGuardUtils;
  const UI = global.MedGuardUI;
  const State = global.MedGuardState;

  const STAGES = [
    { id: "discharged", label: "Hospital Discharge" },
    { id: "medication_plan", label: "Medication Plan" },
    { id: "recovery_active", label: "Recovery Checklist" },
    { id: "follow_up", label: "Follow-Up" },
    { id: "completed", label: "Recovery Complete" },
  ];

  function render() {
    const d = State.getData();
    const p = State.getActivePatient();
    const own = d.dischargeRecords.find((r) => r.patientId === p.id);
    const rec = own || d.dischargeRecords[0];
    if (!rec) return UI.emptyState({ iconName: "hospital", title: "No discharge records", description: "Hospital discharge summaries appear here once added." });

    const doneCount = rec.tasks.filter((t) => t.completed).length;
    const pct = rec.tasks.length ? Math.round((doneCount / rec.tasks.length) * 100) : 0;
    const currentIdx = STAGES.findIndex((s) => s.id === rec.stage);
    const dischargeMeds = d.medications.filter((m) => rec.dischargeMedicationIds.includes(m.id));
    const apts = d.appointments.filter((a) => a.patientId === rec.patientId);

    return `
      <div class="stack-lg">
        ${UI.sectionHeader({
          title: "Hospital & Discharge Care",
          description: "Hospital-to-home recovery tracker linking discharge medications directly to Medicine Guardian, physiotherapy checklists, wound care, and caregiver updates.",
          actionsHtml: !own ? `<button type="button" class="btn btn-primary btn-sm" id="dc-switch-rajesh">Switch to Rajesh Sharma (Post-TKR Case)</button>` : UI.badge("Post-Surgery Active Recovery", "teal"),
        })}
        ${!own ? UI.banner(`No active discharge for <strong>${escapeHtml(p.fullName)}</strong>. Showing <strong>Rajesh Sharma&rsquo;s</strong> seeded post-knee-replacement workflow below.`, "info", true) : ""}

        <div class="card stack-sm">
          <div class="flex-between"><h2 class="card-title">Recovery Workflow Stage</h2><span class="text-xs fw-700 text-teal tabular-nums">${pct}% checklist completed</span></div>
          <div class="grid cols-2 sm-cols-5 grid-gap-sm">
            ${STAGES.map((s, idx) => `<button type="button" class="stage-btn${s.id === rec.stage ? " active" : idx < currentIdx ? " done" : ""}" data-dc-stage="${s.id}" data-dc-id="${rec.id}"><div style="font-size:0.62rem;font-weight:700;opacity:0.85;">STEP ${idx + 1}</div><div class="text-xs fw-600" style="margin-top:2px;">${s.label}</div></button>`).join("")}
          </div>
        </div>

        <div class="grid lg-cols-12 grid-gap-lg">
          <div class="card lg-span-7 stack-md">
            <div class="flex-between flex-wrap divider-bottom" style="align-items:flex-start;">
              <div><h2 class="card-title" style="font-size:1.02rem;">${escapeHtml(rec.primaryReason)}</h2><div class="text-xs text-muted">${escapeHtml(rec.hospitalName)} • ${escapeHtml(rec.department)} • ${escapeHtml(rec.attendingDoctorName)}</div></div>
              ${UI.badge(`Discharged ${formatShortDate(rec.dischargeDate)}`, "blue")}
            </div>
            <p class="text-sm text-sec" style="margin:0;">${escapeHtml(rec.dischargeSummary)}</p>
            <div class="grid sm-cols-2 grid-gap-sm">
              <div class="sub-box"><div class="text-xs fw-700" style="margin-bottom:4px;">Wound-Care Guidance</div><div class="text-xs text-sec">${escapeHtml(rec.woundCareNotes)}</div></div>
              <div class="sub-box"><div class="text-xs fw-700" style="margin-bottom:4px;">Physiotherapy Plan</div><div class="text-xs text-sec">${escapeHtml(rec.physioNotes)}</div></div>
            </div>
            <div class="sub-box-danger">
              <div class="text-xs fw-700 flex-row" style="margin-bottom:5px;">${UI.icon("alert-triangle")} Warning Signs — Seek Immediate Care</div>
              <ul style="margin:0;padding-left:18px;font-size:0.75rem;">${rec.warningSignsToWatch.map((w) => `<li>${escapeHtml(w)}</li>`).join("")}</ul>
            </div>
          </div>

          <div class="card lg-span-5 stack-md">
            <div class="flex-between"><h3 class="card-title flex-row">${UI.icon("pill")} Discharge Medications</h3><a href="#/medicine-guardian" class="link-action">Safety Check</a></div>
            <div class="stack-xs">
              ${dischargeMeds.map((m) => `<div class="sub-box"><div class="flex-between"><strong class="text-xs">${escapeHtml(m.brandName)}</strong>${UI.badge(m.status.replace(/_/g, " "), m.status === "pending_review" ? "warning" : "success")}</div><div class="text-xs text-teal fw-600">${escapeHtml(m.genericName)} (${escapeHtml(m.strengthLabel)})</div><div class="text-xs text-muted">${escapeHtml(m.frequencyLabel)}</div></div>`).join("")}
            </div>
            <div class="divider-top stack-xs">
              <div class="text-xs fw-700">Follow-Up Appointments</div>
              ${apts.map((a) => `<div class="sub-box-blue text-xs"><strong>${escapeHtml(a.doctorName)} (${escapeHtml(a.specialty)})</strong><div>${formatShortDate(a.date)} • ${escapeHtml(a.time)} — ${escapeHtml(a.hospital)}</div><div style="opacity:0.85;">${escapeHtml(a.purpose)}</div></div>`).join("")}
            </div>
          </div>
        </div>

        <div class="grid lg-cols-12 grid-gap-lg">
          <div class="card lg-span-7 stack-sm">
            <div class="flex-between"><h3 class="card-title flex-row">${UI.icon("clipboard-list")} Interactive Recovery Checklist</h3><span class="text-xs fw-600 text-sec tabular-nums">${doneCount} / ${rec.tasks.length} done</span></div>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
            <div class="stack-xs">
              ${rec.tasks.map((t) => `
                <button type="button" class="task-btn${t.completed ? " done" : ""}" data-dc-task="${t.id}" data-dc-id="${rec.id}">
                  <span class="task-check">${t.completed ? UI.icon("check") : ""}</span>
                  <div class="flex-1 min-w-0">
                    <div class="text-xs fw-600" style="${t.completed ? "text-decoration:line-through;color:#64748B;" : "color:#14243A;"}">${escapeHtml(t.title)}</div>
                    <div class="text-xs text-muted" style="font-size:0.67rem;margin-top:2px;">${escapeHtml(t.category.replace(/_/g, " ").toUpperCase())} • Due ${formatShortDate(t.dueDate)}${t.notes ? ` • ${escapeHtml(t.notes)}` : ""}</div>
                  </div>
                </button>
              `).join("")}
            </div>
          </div>

          <div class="card lg-span-5 stack-md">
            <h3 class="card-title flex-row">${UI.icon("message-square-plus")} Caregiver Updates</h3>
            <form id="dc-update-form" class="flex-row" data-dc-id="${rec.id}">
              <input class="input flex-1" id="dc-update-input" placeholder="Log daily recovery or dressing note..." />
              <button type="submit" class="btn btn-primary btn-sm">${UI.icon("send")}</button>
            </form>
            <div class="stack-xs" style="max-height:320px;overflow-y:auto;">
              ${rec.caregiverUpdates.map((u) => `<div class="sub-box text-xs"><div class="flex-between"><strong>${escapeHtml(u.author)}</strong><span class="text-muted" style="font-size:0.65rem;">${formatDateTime(u.timestamp)}</span></div><div class="text-teal fw-600" style="font-size:0.66rem;">${escapeHtml(u.role)}</div><div class="text-sec" style="margin-top:3px;">${escapeHtml(u.message)}</div></div>`).join("")}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function bind() {
    const sw = document.getElementById("dc-switch-rajesh");
    if (sw) sw.addEventListener("click", () => State.switchPatient("pat-rajesh"));
    document.querySelectorAll("[data-dc-stage]").forEach((b) => b.addEventListener("click", () => State.updateDischargeStage(b.dataset.dcId, b.dataset.dcStage)));
    document.querySelectorAll("[data-dc-task]").forEach((b) => b.addEventListener("click", () => State.toggleRecoveryTask(b.dataset.dcId, b.dataset.dcTask)));
    const form = document.getElementById("dc-update-form");
    if (form) form.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = document.getElementById("dc-update-input").value.trim();
      if (!val) return;
      State.addCaregiverUpdate(form.dataset.dcId, val);
    });
  }

  global.MedGuardPages = global.MedGuardPages || {};
  global.MedGuardPages["/discharge-care"] = { render, bind, useShell: true };
})(window);
