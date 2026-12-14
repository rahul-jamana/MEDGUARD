/**
 * MEDGUARD 360 — Module 10: ChronicCare (#/chronic-care)
 */
(function (global) {
  "use strict";

  const { escapeHtml, formatDayMonth, getTodayIso } = global.MedGuardUtils;
  const UI = global.MedGuardUI;
  const State = global.MedGuardState;

  function render() {
    const d = State.getData();
    const p = State.getActivePatient();
    const range = d.ui.chronicRangeDays || 30;
    const series = d.healthReadings.filter((r) => r.patientId === p.id).sort((a, b) => a.date.localeCompare(b.date)).slice(-range);
    const latest = series[series.length - 1] || null;
    const avgAdh = series.length ? Math.round(series.reduce((s, r) => s + r.adherencePct, 0) / series.length) : 0;

    return `
      <div class="stack-lg">
        ${UI.sectionHeader({
          title: "ChronicCare",
          description: `Long-term monitoring dashboard for ${p.fullName} — Diabetes, Hypertension, Heart Health & Weight trends using seeded sample data.`,
          actionsHtml: `
            ${p.id !== "pat-rajesh" ? `<button type="button" class="btn btn-outline btn-sm" id="cc-switch-rajesh">View Rajesh (T2DM + HTN Demo)</button>` : ""}
            <button type="button" class="btn btn-primary btn-sm" id="cc-log-btn">${UI.icon("plus")} Log Vital Reading</button>
          `,
        })}
        ${UI.banner(`Sample trend data for visualization only. ChronicCare does <strong>not</strong> autonomously diagnose disease or modify treatment plans.`, "info", true)}

        <div class="flex-between flex-wrap">
          <div class="flex-row flex-wrap">${(p.chronicCareEnabled || []).map((t) => UI.badge(t.replace(/_/g, " "), "teal")).join("")}</div>
          <div class="segmented">${[7, 30, 90].map((r) => `<button type="button" class="seg-btn${range === r ? " active" : ""}" data-cc-range="${r}">${r} Days</button>`).join("")}</div>
        </div>

        <div class="grid cols-2 lg-cols-4 grid-gap-sm">
          ${UI.kpiCard({ label: "Latest Blood Pressure", value: latest && latest.systolicBP ? `${latest.systolicBP}/${latest.diastolicBP}` : "—", sublabel: "mmHg (demo reading)", iconName: "heart-pulse", tone: "blue" })}
          ${UI.kpiCard({ label: "Fasting Glucose", value: latest && latest.bloodGlucoseFasting ? `${latest.bloodGlucoseFasting}` : "—", sublabel: "mg/dL (sample data)", iconName: "droplets", tone: "teal" })}
          ${UI.kpiCard({ label: "Current Weight", value: latest && latest.weightKg ? `${latest.weightKg} kg` : `${p.weightKg} kg`, sublabel: p.weightGoalKg ? `Demo target: ${p.weightGoalKg} kg` : "Tracked", iconName: "scale", tone: "green" })}
          ${UI.kpiCard({ label: `${range}-Day Adherence`, value: avgAdh ? `${avgAdh}%` : "—", sublabel: "Average logged", iconName: "activity", tone: "amber" })}
        </div>

        ${!series.length
          ? `<div class="card" style="padding:48px 20px;text-align:center;"><div class="text-sm fw-700">No longitudinal readings seeded for ${escapeHtml(p.fullName)}.</div><div class="text-xs text-muted" style="margin-top:4px;">Log a reading above or switch to Rajesh Sharma to view 90-day curves.</div></div>`
          : `<div class="grid lg-cols-2 grid-gap-lg">
              <div class="card"><h3 class="card-title">Blood Glucose Trends</h3><p class="card-subtitle" style="margin-bottom:10px;">Fasting &amp; PP (mg/dL) • ${range}-day window</p><div class="chart-box"><canvas id="cc-glu"></canvas></div></div>
              <div class="card"><h3 class="card-title">Blood Pressure Trends</h3><p class="card-subtitle" style="margin-bottom:10px;">Systolic &amp; Diastolic (mmHg) • ${range}-day window</p><div class="chart-box"><canvas id="cc-bp"></canvas></div></div>
              <div class="card"><h3 class="card-title">Weight History</h3><p class="card-subtitle" style="margin-bottom:10px;">Body weight (kg) • ${range}-day trend</p><div class="chart-box"><canvas id="cc-wt"></canvas></div></div>
              <div class="card"><h3 class="card-title">Medicine Adherence</h3><p class="card-subtitle" style="margin-bottom:10px;">Daily logged adherence (%)</p><div class="chart-box"><canvas id="cc-adh"></canvas></div></div>
            </div>`}
      </div>
    `;
  }

  function bind() {
    const sw = document.getElementById("cc-switch-rajesh");
    if (sw) sw.addEventListener("click", () => State.switchPatient("pat-rajesh"));
    document.querySelectorAll("[data-cc-range]").forEach((b) => b.addEventListener("click", () => State.setUi({ chronicRangeDays: Number(b.dataset.ccRange) })));

    const logBtn = document.getElementById("cc-log-btn");
    if (logBtn) logBtn.addEventListener("click", () => {
      const p = State.getActivePatient();
      UI.openModal({
        title: `Log Vital Reading — ${p.fullName}`,
        bodyHtml: `
          <form id="cc-form" class="stack-sm">
            <div><label class="label">Date *</label><input class="input" type="date" id="ccf-date" required value="${getTodayIso()}" /></div>
            <div class="grid cols-2 grid-gap-sm">
              <div><label class="label">Systolic BP</label><input class="input" type="number" id="ccf-sys" value="126" /></div>
              <div><label class="label">Diastolic BP</label><input class="input" type="number" id="ccf-dia" value="82" /></div>
              <div><label class="label">Glucose Fasting</label><input class="input" type="number" id="ccf-gf" value="112" /></div>
              <div><label class="label">Glucose PP</label><input class="input" type="number" id="ccf-gp" value="148" /></div>
              <div><label class="label">Weight (kg)</label><input class="input" type="number" step="0.1" id="ccf-wt" value="${p.weightKg}" /></div>
              <div><label class="label">Heart Rate (bpm)</label><input class="input" type="number" id="ccf-hr" value="74" /></div>
            </div>
            <div><label class="label">Note</label><textarea class="textarea" id="ccf-note" rows="2"></textarea></div>
            <div class="modal-footer"><button type="button" class="btn btn-outline" id="ccf-cancel">Cancel</button><button type="submit" class="btn btn-primary">Save Reading</button></div>
          </form>
        `,
        onMount(body) {
          body.querySelector("#ccf-cancel").addEventListener("click", UI.closeModal);
          body.querySelector("#cc-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const num = (id) => { const v = body.querySelector(id).value; return v ? Number(v) : undefined; };
            State.addHealthReading({ date: body.querySelector("#ccf-date").value, systolicBP: num("#ccf-sys"), diastolicBP: num("#ccf-dia"), bloodGlucoseFasting: num("#ccf-gf"), bloodGlucosePP: num("#ccf-gp"), weightKg: num("#ccf-wt"), heartRate: num("#ccf-hr"), note: body.querySelector("#ccf-note").value.trim() });
            UI.closeModal();
          });
        },
      });
    });

    const d = State.getData();
    const p = State.getActivePatient();
    const range = d.ui.chronicRangeDays || 30;
    const series = d.healthReadings.filter((r) => r.patientId === p.id).sort((a, b) => a.date.localeCompare(b.date)).slice(-range);
    if (series.length) {
      const labels = series.map((r) => formatDayMonth(r.date));
      const base = { responsive: true, maintainAspectRatio: false, scales: { x: { grid: { display: false }, ticks: { color: "#718096", font: { size: 10 }, maxTicksLimit: 8 } }, y: { grid: { color: "#E8EEF5" }, ticks: { color: "#718096", font: { size: 10 } } } } };
      UI.createChart("cc-glu", { type: "line", data: { labels, datasets: [{ label: "Fasting", data: series.map((r) => r.bloodGlucoseFasting), borderColor: "#0EAAA0", tension: 0.3, pointRadius: 0, borderWidth: 2.2 }, { label: "PP (2hr)", data: series.map((r) => r.bloodGlucosePP), borderColor: "#E9A23B", tension: 0.3, pointRadius: 0, borderWidth: 2.2 }] }, options: { ...base, plugins: { legend: { display: true, labels: { boxWidth: 10, font: { size: 10.5 } } } } } });
      UI.createChart("cc-bp", { type: "line", data: { labels, datasets: [{ label: "Systolic", data: series.map((r) => r.systolicBP), borderColor: "#1463D9", tension: 0.3, pointRadius: 0, borderWidth: 2.2 }, { label: "Diastolic", data: series.map((r) => r.diastolicBP), borderColor: "#0EAAA0", tension: 0.3, pointRadius: 0, borderWidth: 2.2 }] }, options: { ...base, plugins: { legend: { display: true, labels: { boxWidth: 10, font: { size: 10.5 } } } } } });
      UI.createChart("cc-wt", { type: "line", data: { labels, datasets: [{ label: "Weight (kg)", data: series.map((r) => r.weightKg), borderColor: "#0EAAA0", backgroundColor: "rgba(14,170,160,0.16)", fill: true, tension: 0.3, pointRadius: 0, borderWidth: 2.2 }] }, options: { ...base, plugins: { legend: { display: false } } } });
      UI.createChart("cc-adh", { type: "line", data: { labels, datasets: [{ label: "Adherence %", data: series.map((r) => r.adherencePct), borderColor: "#16A36A", backgroundColor: "rgba(22,163,106,0.16)", fill: true, tension: 0.3, pointRadius: 0, borderWidth: 2.2 }] }, options: { ...base, scales: { ...base.scales, y: { ...base.scales.y, min: 50, max: 100 } }, plugins: { legend: { display: false } } } });
    }
  }

  global.MedGuardPages = global.MedGuardPages || {};
  global.MedGuardPages["/chronic-care"] = { render, bind, useShell: true };
})(window);
