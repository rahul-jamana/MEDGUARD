/**
 * MEDGUARD 360 — Module 6: Medicine Schedule & Reminders (#/medicine-schedule)
 */
(function (global) {
  "use strict";

  const { escapeHtml, formatMonthYear, formatShortDate, getTodayIso, isoDaysAgo, SLOT_META, DAYS } = global.MedGuardUtils;
  const UI = global.MedGuardUI;
  const State = global.MedGuardState;
  const S = global.MedGuardServices;
  const Notify = global.MedGuardNotify;

  function render() {
    const d = State.getData();
    const p = State.getActivePatient();
    const view = d.ui.scheduleView || "daily";
    const today = getTodayIso();

    const patientMeds = d.medications.filter((m) => m.patientId === p.id && (m.status === "active" || m.status === "pending_review"));
    const completeMeds = patientMeds.filter((m) => !(m.missingFields || []).includes("timesOfDay") && !(m.missingFields || []).includes("strength"));
    const incompleteMeds = patientMeds.filter((m) => (m.missingFields || []).includes("timesOfDay") || (m.missingFields || []).includes("strength"));

    const getStatus = (medId, date, slot) => {
      const l = d.doseLogs.find((x) => x.patientId === p.id && x.medicationId === medId && x.date === date && x.slot === slot);
      return l ? l.status : "pending";
    };

    let total = 0, taken = 0, skipped = 0;
    completeMeds.forEach((m) => (m.timesOfDay || []).forEach((s) => {
      total++;
      const st = getStatus(m.id, today, s);
      if (st === "taken") taken++;
      if (st === "skipped") skipped++;
    }));
    const pct = total ? Math.round((taken / total) * 100) : 0;
    const missedLogs = d.doseLogs.filter((l) => l.patientId === p.id && l.status === "skipped").sort((a, b) => b.date.localeCompare(a.date));

    let body = "";
    if (view === "daily") {
      body = `
        <div class="grid md-cols-2 grid-gap-lg">
          ${["morning", "afternoon", "evening", "night"].map((slot) => {
            const meds = completeMeds.filter((m) => (m.timesOfDay || []).includes(slot));
            return `
              <div class="card stack-sm">
                <div class="flex-between divider-bottom" style="margin-bottom:4px;padding-bottom:8px;">
                  <div class="flex-row">${UI.icon("clock")}<h3 class="card-title">${SLOT_META[slot].label}</h3></div>
                  <span class="text-xs text-muted">${SLOT_META[slot].window}</span>
                </div>
                ${!meds.length ? `<p class="text-xs text-muted" style="text-align:center;padding:18px 0;">No medicines scheduled.</p>` : meds.map((m) => {
                  const st = getStatus(m.id, today, slot);
                  return `
                    <div class="${st === "taken" ? "sub-box-success" : st === "skipped" ? "sub-box-warning" : "sub-box"} stack-sm">
                      <div class="flex-between" style="align-items:flex-start;">
                        <div>
                          <div class="flex-row flex-wrap" style="gap:6px;"><strong style="color:#14243A;font-size:0.86rem;">${escapeHtml(m.brandName)}</strong>${m.status === "pending_review" ? UI.badge("Review Pending", "warning") : ""}</div>
                          <div class="text-xs text-sec">${escapeHtml(m.genericName)} • ${escapeHtml(m.strengthLabel)} • ${(m.scheduledTimes && m.scheduledTimes[slot]) || SLOT_META[slot].defaultTime}</div>
                          ${m.instructions ? `<div class="text-xs text-muted">${escapeHtml(m.instructions)}</div>` : ""}
                        </div>
                        <button type="button" class="btn btn-ghost btn-icon" data-sched-edit="${m.id}" title="Edit schedule">${UI.icon("edit-3")}</button>
                      </div>
                      <div class="flex-between flex-wrap divider-top" style="margin-top:6px;padding-top:8px;">
                        <div class="flex-row">${UI.switchBtn(m.reminderEnabled, `data-sched-rem="${m.id}"`, `Reminder for ${m.brandName}`)}<span class="text-xs text-muted">Reminder</span></div>
                        <div class="flex-row" style="gap:6px;">
                          <button type="button" class="btn btn-sm ${st === "taken" ? "btn-teal" : "btn-outline"}" data-sched-log="${m.id}" data-slot="${slot}" data-status="taken">${UI.icon("check")} Taken</button>
                          <button type="button" class="btn btn-sm ${st === "skipped" ? "btn-danger" : "btn-outline"}" data-sched-log="${m.id}" data-slot="${slot}" data-status="skipped">${UI.icon("x")} Skip</button>
                        </div>
                      </div>
                    </div>
                  `;
                }).join("")}
              </div>
            `;
          }).join("")}
        </div>
      `;
    } else if (view === "weekly") {
      const now = new Date();
      const dayOfWeek = (now.getDay() + 6) % 7;
      const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek);
      const week = Array.from({ length: 7 }, (_, i) => {
        const dt = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
        const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
        return { iso, day: DAYS[dt.getDay()], num: String(dt.getDate()).padStart(2, "0") };
      });
      body = `
        <div class="card card-flush">
          <div class="table-wrap">
            <table class="data-table" style="min-width:680px;">
              <thead><tr><th>Medicine</th>${week.map((w) => `<th style="text-align:center;${w.iso === today ? "color:#1463D9;" : ""}"><div>${w.day}</div><div style="font-size:0.86rem;">${w.num}</div></th>`).join("")}</tr></thead>
              <tbody>
                ${completeMeds.map((m) => `
                  <tr>
                    <td><div class="fw-700">${escapeHtml(m.brandName)}</div><div class="text-xs text-muted">${escapeHtml((m.timesOfDay || []).join(", "))}</div></td>
                    ${week.map((w) => {
                      const logs = d.doseLogs.filter((l) => l.patientId === p.id && l.medicationId === m.id && l.date === w.iso);
                      const hasSkip = logs.some((l) => l.status === "skipped");
                      const hasTake = logs.some((l) => l.status === "taken");
                      const style = hasSkip ? "background:#FDF4E6;color:#A86910;" : hasTake ? "background:#E8F7F0;color:#107A4E;" : w.iso > today ? "background:#F1F5F9;color:#94A3B8;" : "background:#EBF2FC;color:#1463D9;";
                      return `<td style="text-align:center;"><span style="display:inline-flex;width:28px;height:28px;border-radius:50%;align-items:center;justify-content:center;font-weight:700;${style}">${hasSkip ? "!" : hasTake ? "✓" : "·"}</span></td>`;
                    }).join("")}
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (view === "monthly") {
      const now = new Date();
      const totalDays = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      const cells = Array.from({ length: totalDays }, (_, i) => {
        const day = i + 1;
        const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
        const logs = d.doseLogs.filter((l) => l.patientId === p.id && l.date === iso);
        return { day, isToday: iso === today, taken: logs.some((l) => l.status === "taken"), skipped: logs.some((l) => l.status === "skipped") };
      });
      body = `
        <div class="card stack-md">
          <div class="flex-between">
            <h3 class="card-title">${formatMonthYear(now)} Adherence Calendar</h3>
            <div class="flex-row text-xs text-sec"><span><span class="status-dot-live" style="background:#16A36A;"></span>Logged</span><span><span class="status-dot-live" style="background:#E9A23B;"></span>Skipped</span></div>
          </div>
          <div class="month-grid">
            ${cells.map((c) => `
              <div class="month-cell${c.isToday ? " today" : ""}">
                <span class="text-xs fw-700 tabular-nums" style="${c.isToday ? "color:#1463D9;" : ""}">${c.day}</span>
                <div class="flex-row" style="gap:4px;">${c.taken ? `<span style="width:8px;height:8px;border-radius:50%;background:#16A36A;"></span>` : ""}${c.skipped ? `<span style="width:8px;height:8px;border-radius:50%;background:#E9A23B;"></span>` : ""}</div>
              </div>
            `).join("")}
          </div>
        </div>
      `;
    } else {
      body = `
        <div class="card stack-sm">
          <h3 class="card-title">Missed / Skipped Dose History</h3>
          ${!missedLogs.length
            ? `<p class="text-xs text-muted">No skipped doses recorded for ${escapeHtml(p.fullName)}.</p>`
            : missedLogs.map((l) => {
                const m = d.medications.find((x) => x.id === l.medicationId);
                return `<div class="sub-box-warning flex-between flex-wrap text-xs"><div><strong>${escapeHtml(m ? m.brandName : "Medicine")} — ${SLOT_META[l.slot].label}</strong><div>${formatShortDate(l.date)} • ${escapeHtml(l.scheduledTime)}${l.note ? ` • ${escapeHtml(l.note)}` : ""}</div></div>${UI.badge("Skipped", "warning")}</div>`;
              }).join("")}
          <div class="text-xs text-muted">Demo history spans ${formatShortDate(isoDaysAgo(6))} through today.</div>
        </div>
      `;
    }

    return `
      <div class="stack-lg">
        ${UI.sectionHeader({
          title: "Medicine Schedule & Reminders",
          description: `Daily, weekly, and monthly medication planner for ${p.fullName}. Marking a dose updates adherence and dashboard KPIs instantly.`,
          actionsHtml: `
            <button type="button" class="btn btn-outline btn-sm" id="sched-speak-btn">${UI.icon("volume-2")} Read Aloud</button>
            <button type="button" class="btn btn-outline btn-sm" id="sched-test-rem">${UI.icon("bell")} Live Reminder</button>
            <button type="button" class="btn btn-primary btn-sm" id="sched-add-btn">${UI.icon("plus")} Add Reminder</button>
          `,
        })}
        ${incompleteMeds.length ? UI.banner(`<strong>Incomplete Prescription Excluded from Auto-Schedule:</strong> ${escapeHtml(incompleteMeds.map((m) => m.brandName).join(", "))} is missing verified strength or ingredient details and is not auto-scheduled.`, "warning", true) : ""}
        <div class="card">
          <div class="flex-between flex-wrap" style="gap:16px;">
            <div>
              <div class="text-xs fw-600 text-muted">Today&rsquo;s Progress (${formatShortDate(today)})</div>
              <div class="flex-row" style="align-items:baseline;margin-top:4px;"><strong style="font-size:1.9rem;" class="tabular-nums">${pct}%</strong><span class="text-xs text-sec">${taken} taken • ${skipped} skipped • ${Math.max(0, total - taken - skipped)} pending</span></div>
            </div>
            <div style="width:min(280px,100%);">
              <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
              <div class="text-xs text-muted" style="text-align:right;margin-top:4px;">${taken} of ${total} scheduled doses logged</div>
            </div>
          </div>
        </div>
        ${UI.tabs([
          { id: "daily", label: "Daily Schedule" },
          { id: "weekly", label: "Weekly Calendar" },
          { id: "monthly", label: "Monthly Overview" },
          { id: "missed", label: "Missed History", count: missedLogs.length },
        ], view, "data-sched-tab")}
        ${body}
      </div>
    `;
  }

  function bind() {
    document.querySelectorAll("[data-sched-tab]").forEach((b) => b.addEventListener("click", () => State.setUi({ scheduleView: b.dataset.schedTab })));
    const speakBtn = document.getElementById("sched-speak-btn");
    if (speakBtn) speakBtn.addEventListener("click", () => S.speakSchedule(State.getActivePatient(), State.getData().medications));

    const testBtn = document.getElementById("sched-test-rem");
    if (testBtn) testBtn.addEventListener("click", () => {
      const p = State.getActivePatient();
      const firstMed = State.getData().medications.find((m) => m.patientId === p.id && m.status === "active" && (m.timesOfDay || []).length);
      if (!firstMed) {
        Notify.info(`Reminder Preview for ${p.fullName}`, "No active scheduled medications found.");
        return;
      }
      const slot = firstMed.timesOfDay[0];
      Notify.showLiveReminderPrompt(p.fullName, `${firstMed.brandName} (${firstMed.strengthLabel})`, SLOT_META[slot].label, (actionStatus) => {
        State.logDose(firstMed.id, getTodayIso(), slot, actionStatus, "Logged via live reminder prompt");
      });
    });
    const addBtn = document.getElementById("sched-add-btn");
    if (addBtn) addBtn.addEventListener("click", UI.openAddMedicationModal);

    const today = getTodayIso();
    document.querySelectorAll("[data-sched-log]").forEach((b) => b.addEventListener("click", () => State.logDose(b.dataset.schedLog, today, b.dataset.slot, b.dataset.status)));
    document.querySelectorAll("[data-sched-rem]").forEach((b) => b.addEventListener("click", () => {
      const m = State.getData().medications.find((x) => x.id === b.dataset.schedRem);
      if (m) State.updateMedication(m.id, { reminderEnabled: !m.reminderEnabled });
    }));
    document.querySelectorAll("[data-sched-edit]").forEach((b) => b.addEventListener("click", () => {
      const m = State.getData().medications.find((x) => x.id === b.dataset.schedEdit);
      if (!m) return;
      const slots = new Set(m.timesOfDay || []);
      UI.openModal({
        title: `Edit Schedule: ${m.brandName}`,
        size: "sm",
        bodyHtml: `<div class="stack-md"><div class="grid cols-2 grid-gap-sm">${["morning", "afternoon", "evening", "night"].map((s) => `<button type="button" class="slot-pill${slots.has(s) ? " active" : ""}" data-es="${s}">${SLOT_META[s].label}</button>`).join("")}</div><div class="modal-footer"><button type="button" class="btn btn-outline" id="es-cancel">Cancel</button><button type="button" class="btn btn-primary" id="es-save">Save Schedule</button></div></div>`,
        onMount(body) {
          body.querySelectorAll("[data-es]").forEach((sb) => sb.addEventListener("click", () => {
            const s = sb.dataset.es;
            if (slots.has(s)) slots.delete(s); else slots.add(s);
            sb.classList.toggle("active", slots.has(s));
          }));
          body.querySelector("#es-cancel").addEventListener("click", UI.closeModal);
          body.querySelector("#es-save").addEventListener("click", () => {
            if (!slots.size) { Notify.error("Pick at least one slot."); return; }
            State.updateMedication(m.id, { timesOfDay: Array.from(slots) });
            UI.closeModal();
          });
        },
      });
    }));
  }

  global.MedGuardPages = global.MedGuardPages || {};
  global.MedGuardPages["/medicine-schedule"] = { render, bind, useShell: true };
})(window);
