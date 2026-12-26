/**
 * MEDGUARD 360 — Module 1: Overview Dashboard (#/dashboard)
 */
(function (global) {
  "use strict";

  const { escapeHtml, formatDateTime, formatDayMonth, formatInr, formatShortDate, getTodayIso, SLOT_META } = global.MedGuardUtils;
  const UI = global.MedGuardUI;
  const State = global.MedGuardState;
  const S = global.MedGuardServices;

  function render() {
    const d = State.getData();
    const patient = State.getActivePatient();
    const metrics = State.getDashboardMetrics();
    const today = getTodayIso();

    const patientMeds = d.medications.filter((m) => m.patientId === patient.id && (m.status === "active" || m.status === "pending_review"));
    const dupCount = metrics.activePatientAlerts.filter((a) => a.type === "duplicate_ingredient").length;
    const intCount = metrics.activePatientAlerts.filter((a) => a.type === "drug_interaction").length;
    const algCount = metrics.activePatientAlerts.filter((a) => a.type === "allergy_warning").length;
    const incCount = metrics.activePatientAlerts.filter((a) => a.type === "incomplete_data").length;
    const chronicActive = patient.conditions.filter((c) => c.status !== "resolved").length;

    const getDoseStatus = (medId, slot) => {
      const entry = d.doseLogs.find((l) => l.patientId === patient.id && l.medicationId === medId && l.date === today && l.slot === slot);
      return entry ? entry.status : "pending";
    };

    const patientActivity = d.activityLog.filter((a) => a.patientId === patient.id).slice(0, 7);
    const activityList = patientActivity.length ? patientActivity : d.activityLog.slice(0, 6);

    const hasReadings = d.healthReadings.some((r) => r.patientId === patient.id);
    const readiness = S.calculateHealthReadiness(patient, metrics.activePatientAlerts, d.healthReadings);
    const refills = S.calculateRefillCountdowns(patient.id, d.medications, d.catalogue, d.pharmacies).slice(0, 4);

    return `
      <div class="stack-lg">
        ${UI.sectionHeader({
          title: "Overview Dashboard",
          description: `Unified clinical view for ${patient.fullName} (${patient.relationshipLabel}). Every count and chart updates live from shared in-memory state.`,
          badgeHtml: UI.badge("Live Connected State", "teal"),
          actionsHtml: `
            <a href="#/prescription-scanner" class="btn btn-primary btn-sm">${UI.icon("scan-line")} Scan Prescription</a>
            <button type="button" class="btn btn-outline btn-sm" id="dash-add-med">${UI.icon("plus")} Add Medicine</button>
          `,
        })}

        ${metrics.unresolvedAlertsForPatient > 0
          ? UI.banner(`<div class="banner-row"><span><strong>${metrics.unresolvedAlertsForPatient} active safety flag(s) detected for ${escapeHtml(patient.fullName)}</strong>${dupCount ? ` (${dupCount} duplicate ingredient${intCount || algCount ? ", " : ""}` : "("}${intCount ? `${intCount} sample interaction${algCount ? ", " : ""}` : ""}${algCount ? `${algCount} allergy check` : ""}). Demo decision-support flags require pharmacist or doctor review.</span><a href="#/medicine-guardian" class="link-action" style="color:inherit;text-decoration:underline;flex-shrink:0;">Open Medicine Guardian ${UI.icon("arrow-right")}</a></div>`, "danger")
          : UI.banner(`No known alerts triggered in the sample demo rule set for <strong>${escapeHtml(patient.fullName)}</strong>. Note: absence of a demo alert does not guarantee clinical safety.`, "success")
        }

        <!-- KPI Grid (4 x 2 spacious layout) -->
        <div class="grid cols-2 md-cols-4 grid-gap-sm">
          ${UI.kpiCard({ label: "Registered Patients", value: metrics.totalPatients, sublabel: "Family profiles", iconName: "users", tone: "blue", href: "/family-health" })}
          ${UI.kpiCard({ label: "Active Med Plans", value: metrics.activeMedicationPlans, sublabel: `${metrics.activePatientMedCount} for active`, iconName: "pill", tone: "teal", href: "/medicine-guardian" })}
          ${UI.kpiCard({ label: "Scheduled Today", value: `${metrics.takenTodayCount}/${metrics.scheduledTodayCount}`, sublabel: "Doses logged", iconName: "calendar-clock", tone: "green", href: "/medicine-schedule" })}
          ${UI.kpiCard({ label: "Pharmacist Queue", value: metrics.pendingReviewsTotal, sublabel: `${metrics.pendingReviewsForPatient} for active`, iconName: "clipboard-check", tone: "amber", href: "/medicine-guardian" })}
          ${UI.kpiCard({ label: "Drug Safety Alerts", value: metrics.unresolvedAlertsTotal, sublabel: `${metrics.unresolvedAlertsForPatient} for active`, iconName: "shield-alert", tone: metrics.unresolvedAlertsTotal > 0 ? "red" : "green", href: "/medicine-guardian" })}
          ${UI.kpiCard({ label: "Upcoming Lab Tests", value: metrics.upcomingLabTests, sublabel: "Scheduled / pending", iconName: "flask-conical", tone: "blue", href: "/diagnostics" })}
          ${UI.kpiCard({ label: "Chronic Care", value: chronicActive > 0 ? `${chronicActive} Active` : "Routine", sublabel: metrics.avgAdherence > 0 ? `${metrics.avgAdherence}% avg adherence` : "No vitals", iconName: "activity", tone: "teal", href: "/chronic-care" })}
          ${UI.kpiCard({ label: "Family Profiles", value: d.patients.length, sublabel: "Switch anytime", iconName: "file-heart", tone: "slate", href: "/family-health" })}
        </div>

        <!-- Quick Actions -->
        <div class="card" style="padding:14px;">
          <div class="text-xs fw-700 text-muted" style="text-transform:uppercase;letter-spacing:0.05em;margin-bottom:10px;">Quick Actions</div>
          <div class="grid cols-2 sm-cols-3 lg-cols-6 grid-gap-sm" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));">
            <a href="#/prescription-scanner" class="quick-action-tile">${UI.icon("scan-line")}<span>Scan Prescription</span></a>
            <button type="button" class="quick-action-tile" id="qa-add-med">${UI.icon("plus")}<span>Add Medicine</span></button>
            <a href="#/interaction-checker" class="quick-action-tile">${UI.icon("git-compare-arrows")}<span>Check Interactions</span></a>
            <a href="#/diagnostics" class="quick-action-tile">${UI.icon("upload")}<span>Upload Lab Report</span></a>
            <a href="#/health-passport" class="quick-action-tile">${UI.icon("file-heart")}<span>Health Passport</span></a>
            <a href="#/family-health" class="quick-action-tile">${UI.icon("user-plus")}<span>Add Family Member</span></a>
          </div>
        </div>

        <!-- Health Overview & Safety Overview -->
        <div class="grid lg-cols-12 grid-gap-lg">
          <div class="card lg-span-5" style="display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <div class="card-header">
                <h2 class="card-title">Health Overview</h2>
                <a href="#/health-passport" class="link-action">Open Passport</a>
              </div>
              <div class="flex-row divider-bottom">
                <span class="avatar avatar-lg" style="background:${patient.accentColor};">${escapeHtml(patient.avatarInitials)}</span>
                <div class="min-w-0">
                  <div class="fw-700 truncate" style="font-size:1rem;">${escapeHtml(patient.fullName)}</div>
                  <div class="text-xs text-muted">${escapeHtml(patient.relationshipLabel)} • ${escapeHtml(patient.city)}, ${escapeHtml(patient.state)}</div>
                  <div class="font-mono text-xs text-sec" style="margin-top:2px;">${escapeHtml(patient.abhaDemoId)}</div>
                </div>
              </div>
              <div class="grid cols-3 grid-gap-sm divider-bottom">
                <div class="sub-box"><div class="text-xs text-muted">Age / Gender</div><div class="text-sm fw-700 tabular-nums">${patient.age}Y / ${patient.gender[0]}</div></div>
                <div class="sub-box-danger" style="padding:12px;"><div class="text-xs">Blood Group</div><div class="text-sm fw-700">${escapeHtml(patient.bloodGroup)}</div></div>
                <div class="sub-box-blue" style="padding:12px;"><div class="text-xs">Active Meds</div><div class="text-sm fw-700 tabular-nums">${metrics.activePatientMedCount}</div></div>
              </div>
              <div class="text-xs fw-600 text-sec" style="margin-bottom:8px;">Known Allergies &amp; BMI</div>
              <div class="flex-row flex-wrap">
                ${UI.badge(`BMI ${readiness.bmi} • ${readiness.bmiCategory}`, "neutral")}
                ${patient.allergies.length
                  ? patient.allergies.map((a) => UI.badge(`${escapeHtml(a.substance)} (${a.severity})`, a.severity === "severe" ? "danger" : "warning")).join("")
                  : `<span class="text-xs text-muted">No allergies recorded in demo profile.</span>`}
              </div>
            </div>
            <div class="flex-between divider-top text-xs">
              <span class="text-muted">Emergency Profile QR Ready</span>
              <a href="#/emergency-profile" class="link-action" style="color:#DC4655;">View Emergency Card</a>
            </div>
          </div>

          <div class="card lg-span-7" style="display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <div class="card-header">
                <div class="flex-row">${UI.icon("shield-check")}<h2 class="card-title">Medicine Safety Overview</h2></div>
                <a href="#/medicine-guardian" class="link-action">Open Review Queue ${UI.icon("arrow-right")}</a>
              </div>
              <div class="grid cols-2 sm-cols-4 grid-gap-sm" style="margin-bottom:14px;">
                ${[
                  { label: "Duplicate", count: dupCount, variant: dupCount > 0 ? "danger" : "success" },
                  { label: "Interactions", count: intCount, variant: intCount > 0 ? "warning" : "success" },
                  { label: "Allergy Flags", count: algCount, variant: algCount > 0 ? "danger" : "success" },
                  { label: "Missing Info", count: incCount, variant: incCount > 0 ? "neutral" : "success" },
                ].map((b) => `
                  <div class="sub-box">
                    <div class="text-xs text-sec">${b.label}</div>
                    <div class="flex-between" style="margin-top:6px;">
                      <strong class="tabular-nums" style="font-size:1.25rem;">${b.count}</strong>
                      ${UI.badge(b.count > 0 ? "Check" : "0", b.variant)}
                    </div>
                  </div>
                `).join("")}
              </div>
              <div class="stack-sm">
                ${metrics.activePatientAlerts.length === 0
                  ? `<div class="sub-box-success text-xs">No simulated duplicate, interaction, or allergy alerts triggered for <strong>${escapeHtml(patient.fullName)}</strong>.</div>`
                  : metrics.activePatientAlerts.slice(0, 3).map((a) => `
                      <a href="#/medicine-guardian" class="sub-box-white flex-between" style="align-items:flex-start;gap:12px;">
                        <div class="min-w-0">
                          <div class="text-xs fw-700 truncate">${escapeHtml(a.title)}</div>
                          <div class="text-xs text-muted truncate" style="margin-top:2px;">${escapeHtml(a.summary)}</div>
                        </div>
                        ${UI.badge(a.reviewStatus.replace(/_/g, " "), a.reviewStatus === "reviewed" ? "success" : a.reviewStatus === "dismissed" ? "neutral" : "warning")}
                      </a>
                    `).join("")}
              </div>
            </div>
            <div class="text-xs text-muted" style="margin-top:12px;">
              Pending pharmacist reviews for ${escapeHtml(patient.fullName)}: <strong>${metrics.pendingReviewsForPatient}</strong> • Simulated demo rules only — not clinically validated.
            </div>
          </div>
        </div>

        <!-- Today's Schedule & Timeline -->
        <div class="grid lg-cols-12 grid-gap-lg">
          <div class="card lg-span-7">
            <div class="card-header">
              <div>
                <h2 class="card-title">Today&rsquo;s Medicine Schedule</h2>
                <p class="card-subtitle">${formatShortDate(today)} • Tap to mark taken or skipped live</p>
              </div>
              <div class="flex-row" style="gap:8px;">
                <button type="button" class="btn btn-outline btn-sm" id="dash-speak-btn" title="Read schedule aloud for elderly patients">${UI.icon("volume-2")} Read Aloud</button>
                <a href="#/medicine-schedule" class="link-action">Full Calendar</a>
              </div>
            </div>
            <div class="grid sm-cols-2 grid-gap-sm">
              ${["morning", "afternoon", "evening", "night"].map((slot) => {
                const meds = patientMeds.filter((m) => (m.timesOfDay || []).includes(slot));
                return `
                  <div class="sub-box">
                    <div class="flex-between" style="margin-bottom:8px;">
                      <span class="text-xs fw-700">${SLOT_META[slot].label}</span>
                      <span class="text-xs text-muted">${SLOT_META[slot].window}</span>
                    </div>
                    ${meds.length === 0
                      ? `<div class="text-xs text-muted" style="padding:8px 0;">No medicines scheduled</div>`
                      : `<div class="stack-xs">
                          ${meds.map((m) => {
                            const st = getDoseStatus(m.id, slot);
                            return `
                              <div class="sub-box-white flex-between" style="padding:8px 10px;">
                                <div class="min-w-0">
                                  <div class="text-xs fw-700 truncate">${escapeHtml(m.brandName)}</div>
                                  <div class="text-xs text-muted truncate" style="font-size:0.68rem;">${escapeHtml(m.strengthLabel)} • ${(m.scheduledTimes && m.scheduledTimes[slot]) || SLOT_META[slot].defaultTime}</div>
                                </div>
                                <div class="flex-row" style="gap:4px;">
                                  <button type="button" class="dose-btn dose-btn-taken${st === "taken" ? " active" : ""}" data-dose-med="${m.id}" data-dose-slot="${slot}" data-dose-status="taken" title="Mark taken">${UI.icon("check")}</button>
                                  <button type="button" class="dose-btn dose-btn-skipped${st === "skipped" ? " active" : ""}" data-dose-med="${m.id}" data-dose-slot="${slot}" data-dose-status="skipped" title="Mark skipped">${UI.icon("x")}</button>
                                </div>
                              </div>
                            `;
                          }).join("")}
                        </div>`}
                  </div>
                `;
              }).join("")}
            </div>
          </div>

          <div class="card lg-span-5">
            <div class="card-header">
              <h2 class="card-title">Health Activity Timeline</h2>
              <a href="#/health-passport" class="link-action">View All</a>
            </div>
            <ul class="timeline">
              ${activityList.map((ev) => {
                const dotCls = ev.type === "alert_detected" ? "timeline-dot-red" : ev.type === "medicine_reviewed" ? "timeline-dot-green" : ev.type === "prescription_added" ? "timeline-dot-blue" : "";
                return `
                  <li class="timeline-item">
                    <span class="timeline-dot ${dotCls}"></span>
                    <div class="text-xs fw-700">${escapeHtml(ev.title)}</div>
                    <div class="text-xs text-sec" style="margin-top:2px;">${escapeHtml(ev.description)}</div>
                    <div class="text-xs text-muted" style="font-size:0.66rem;margin-top:2px;">${formatDateTime(ev.timestamp)} • ${escapeHtml(ev.actor)}</div>
                  </li>
                `;
              }).join("")}
            </ul>
          </div>
        </div>

        <!-- 3 Recharts -> Chart.js Trend Charts -->
        <div class="grid lg-cols-3 grid-gap-lg">
          <div class="card">
            <div class="card-header">
              <div><h3 class="card-title">Medication Adherence</h3><p class="card-subtitle">Last 14 days (demo readings)</p></div>
              ${UI.badge(metrics.avgAdherence ? `${metrics.avgAdherence}%` : "—", "success")}
            </div>
            ${hasReadings ? `<div class="chart-box chart-box-sm"><canvas id="dash-chart-adh"></canvas></div>` : `<div class="text-xs text-muted" style="padding:56px 0;text-align:center;">No adherence history seeded.</div>`}
          </div>
          <div class="card">
            <div class="card-header">
              <div><h3 class="card-title">Blood Pressure Trend</h3><p class="card-subtitle">Systolic / Diastolic (mmHg)</p></div>
              ${UI.badge(metrics.latestReading && metrics.latestReading.systolicBP ? `${metrics.latestReading.systolicBP}/${metrics.latestReading.diastolicBP}` : "No data", "blue")}
            </div>
            ${hasReadings ? `<div class="chart-box chart-box-sm"><canvas id="dash-chart-bp"></canvas></div>` : `<div class="text-xs text-muted" style="padding:56px 0;text-align:center;">No BP readings seeded.</div>`}
          </div>
          <div class="card">
            <div class="card-header">
              <div><h3 class="card-title">Blood Glucose Trend</h3><p class="card-subtitle">Fasting &amp; PP (mg/dL)</p></div>
              ${UI.badge(metrics.latestReading && metrics.latestReading.bloodGlucoseFasting ? `${metrics.latestReading.bloodGlucoseFasting} mg/dL` : "No data", "teal")}
            </div>
            ${hasReadings ? `<div class="chart-box chart-box-sm"><canvas id="dash-chart-glu"></canvas></div>` : `<div class="text-xs text-muted" style="padding:56px 0;text-align:center;">No glucose readings seeded.</div>`}
          </div>
        </div>

        <!-- Course Refill Countdowns & Generic Awareness -->
        ${refills.length ? `
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Course Supply &amp; Refill Countdown</h2>
                <p class="card-subtitle">Remaining course days &amp; illustrative generic price awareness (verify with pharmacist before any brand change)</p>
              </div>
              <a href="#/generic-medicines" class="link-action">Compare Equivalents ${UI.icon("arrow-right")}</a>
            </div>
            <div class="grid sm-cols-2 lg-cols-4 grid-gap-sm">
              ${refills.map((rf) => `
                <div class="${rf.refillUrgent ? "sub-box-warning" : "sub-box"}">
                  <div class="flex-between">
                    <strong class="text-xs truncate">${escapeHtml(rf.brandName)}</strong>
                    ${rf.daysRemaining !== null
                      ? UI.badge(rf.daysRemaining <= 0 ? "Course ending" : `${rf.daysRemaining}d left`, rf.refillUrgent ? "warning" : "blue")
                      : UI.badge("Ongoing", "neutral")}
                  </div>
                  <div class="text-xs text-muted" style="margin-top:4px;">${escapeHtml(rf.genericName)} • ${rf.inStockPharmacies} demo pharmacies</div>
                  ${rf.lowestGenericBrand ? `<div class="text-xs text-teal fw-600" style="margin-top:4px;">Lower-cost demo peer: ${escapeHtml(rf.lowestGenericBrand)} (-${formatInr(rf.genericSavingsUnitInr)}/unit)</div>` : ""}
                </div>
              `).join("")}
            </div>
          </div>
        ` : ""}

        <!-- Family Health Overview Switcher -->
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Family Health Overview</h2>
              <p class="card-subtitle">Click any profile to switch the entire workspace instantaneously</p>
            </div>
            <a href="#/family-health" class="link-action">Manage Family</a>
          </div>
          <div class="grid sm-cols-2 lg-cols-5 grid-gap-sm">
            ${d.patients.map((p) => {
              const pAlerts = (metrics.allAlertsByPatient[p.id] || []).filter((a) => a.reviewStatus !== "reviewed" && a.reviewStatus !== "dismissed").length;
              const pMeds = d.medications.filter((m) => m.patientId === p.id && (m.status === "active" || m.status === "pending_review")).length;
              return `
                <button type="button" class="selectable-card${p.id === patient.id ? " selected" : ""}" data-dash-switch="${p.id}">
                  <div class="flex-row" style="margin-bottom:10px;">
                    <span class="avatar avatar-md" style="background:${p.accentColor};">${escapeHtml(p.avatarInitials)}</span>
                    <div class="min-w-0">
                      <div class="text-xs fw-700 truncate">${escapeHtml(p.fullName)}</div>
                      <div class="text-xs text-muted" style="font-size:0.68rem;">${escapeHtml(p.relationshipLabel)} • ${p.age}Y • ${escapeHtml(p.bloodGroup)}</div>
                    </div>
                  </div>
                  <div class="flex-between text-xs">
                    <span class="text-sec tabular-nums">${pMeds} meds</span>
                    ${pAlerts > 0 ? UI.badge(`${pAlerts} alert${pAlerts > 1 ? "s" : ""}`, "danger") : UI.badge("Clear", "success")}
                  </div>
                </button>
              `;
            }).join("")}
          </div>
        </div>
      </div>
    `;
  }

  function bind() {
    const add1 = document.getElementById("dash-add-med");
    const add2 = document.getElementById("qa-add-med");
    if (add1) add1.addEventListener("click", UI.openAddMedicationModal);
    if (add2) add2.addEventListener("click", UI.openAddMedicationModal);

    const speakBtn = document.getElementById("dash-speak-btn");
    if (speakBtn) speakBtn.addEventListener("click", () => S.speakSchedule(State.getActivePatient(), State.getData().medications));

    const today = getTodayIso();
    document.querySelectorAll("[data-dose-med]").forEach((btn) => {
      btn.addEventListener("click", () => {
        State.logDose(btn.dataset.doseMed, today, btn.dataset.doseSlot, btn.dataset.doseStatus);
      });
    });

    document.querySelectorAll("[data-dash-switch]").forEach((btn) => {
      btn.addEventListener("click", () => State.switchPatient(btn.dataset.dashSwitch));
    });

    // Build Chart.js instances
    const d = State.getData();
    const patient = State.getActivePatient();
    const readings = d.healthReadings.filter((r) => r.patientId === patient.id).sort((a, b) => a.date.localeCompare(b.date)).slice(-14);
    if (readings.length) {
      const labels = readings.map((r) => formatDayMonth(r.date));
      const baseOpts = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { backgroundColor: "#14243A", padding: 9, cornerRadius: 8 } },
        scales: {
          x: { grid: { display: false }, ticks: { color: "#718096", font: { size: 10 }, maxTicksLimit: 6 } },
          y: { grid: { color: "#E8EEF5" }, ticks: { color: "#718096", font: { size: 10 } } },
        },
      };

      UI.createChart("dash-chart-adh", {
        type: "line",
        data: { labels, datasets: [{ label: "Adherence %", data: readings.map((r) => r.adherencePct), borderColor: "#1463D9", backgroundColor: "rgba(20,99,217,0.14)", fill: true, tension: 0.35, pointRadius: 0, borderWidth: 2 }] },
        options: { ...baseOpts, scales: { ...baseOpts.scales, y: { ...baseOpts.scales.y, min: 50, max: 100 } } },
      });
      UI.createChart("dash-chart-bp", {
        type: "line",
        data: {
          labels,
          datasets: [
            { label: "Systolic", data: readings.map((r) => r.systolicBP), borderColor: "#1463D9", tension: 0.3, pointRadius: 0, borderWidth: 2 },
            { label: "Diastolic", data: readings.map((r) => r.diastolicBP), borderColor: "#0EAAA0", tension: 0.3, pointRadius: 0, borderWidth: 2 },
          ],
        },
        options: { ...baseOpts, plugins: { ...baseOpts.plugins, legend: { display: true, labels: { boxWidth: 10, font: { size: 10 } } } } },
      });
      UI.createChart("dash-chart-glu", {
        type: "line",
        data: {
          labels,
          datasets: [
            { label: "Fasting", data: readings.map((r) => r.bloodGlucoseFasting), borderColor: "#0EAAA0", tension: 0.3, pointRadius: 0, borderWidth: 2 },
            { label: "PP (2hr)", data: readings.map((r) => r.bloodGlucosePP), borderColor: "#E9A23B", tension: 0.3, pointRadius: 0, borderWidth: 2 },
          ],
        },
        options: { ...baseOpts, plugins: { ...baseOpts.plugins, legend: { display: true, labels: { boxWidth: 10, font: { size: 10 } } } } },
      });
    }
  }

  global.MedGuardPages = global.MedGuardPages || {};
  global.MedGuardPages["/dashboard"] = { render, bind, useShell: true };
})(window);
