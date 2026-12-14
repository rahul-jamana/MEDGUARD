/**
 * MEDGUARD 360 — Module 14: Healthcare Analytics (#/analytics)
 */
(function (global) {
  "use strict";

  const { formatInr } = global.MedGuardUtils;
  const UI = global.MedGuardUI;
  const State = global.MedGuardState;
  const S = global.MedGuardServices;

  function render() {
    const d = State.getData();
    const range = d.ui.analyticsRangeDays || 30;
    const tab = d.ui.analyticsTab || "overview";
    const data = S.computeAnalyticsData(d, range);
    const pendingReviews = d.pharmacistReviews.filter((r) => r.status === "pending" || r.status === "in_review" || r.status === "clarification_requested").length;

    let body = "";
    if (tab === "overview") {
      body = `
        <div class="grid lg-cols-12 grid-gap-lg">
          <div class="card lg-span-7">
            <h2 class="card-title">Medication Adherence Trend (${range} Days)</h2>
            <p class="card-subtitle" style="margin-bottom:10px;">Mean adherence percentage across tracked family members</p>
            <div class="chart-box chart-box-lg"><canvas id="an-adh-chart"></canvas></div>
          </div>
          <div class="card lg-span-5">
            <h2 class="card-title">Alert Category Distribution</h2>
            <p class="card-subtitle" style="margin-bottom:10px;">Live breakdown from deterministic safety engine</p>
            <div class="chart-box chart-box-lg"><canvas id="an-pie-chart"></canvas></div>
          </div>
        </div>
      `;
    } else if (tab === "safety") {
      body = `
        <div class="grid lg-cols-2 grid-gap-lg">
          <div class="card">
            <h2 class="card-title">Pharmacist Review Queue Breakdown</h2>
            <p class="card-subtitle" style="margin-bottom:10px;">Updates live when a pharmacist approves, clarifies, or dismisses an alert</p>
            <div class="chart-box chart-box-lg"><canvas id="an-rev-chart"></canvas></div>
          </div>
          <div class="card stack-md">
            <h2 class="card-title">Diagnostic Follow-Up &amp; Activity Summary</h2>
            <div class="sub-box">
              <div class="flex-between text-xs fw-600" style="margin-bottom:8px;"><span>Diagnostic Reports Reviewed</span><span class="text-primary-blue tabular-nums">${data.labCompleted} / ${data.labTotal} (${data.labFollowUpPct}%)</span></div>
              <div class="progress-track"><div class="progress-fill progress-fill-teal" style="width:${data.labFollowUpPct}%;"></div></div>
            </div>
            <div class="grid cols-2 grid-gap-sm">
              <div class="sub-box"><div class="text-xs text-muted">Activity Events</div><div style="font-size:1.5rem;font-weight:700;" class="tabular-nums">${data.patientActivityCount}</div></div>
              <div class="sub-box"><div class="text-xs text-muted">Prescriptions in Vault</div><div style="font-size:1.5rem;font-weight:700;" class="tabular-nums">${d.prescriptions.length}</div></div>
            </div>
            <p class="text-xs text-sec" style="margin:0;">Separating automated alert detection from pharmacist sign-off lets teams track review backlog cleanly.</p>
          </div>
        </div>
      `;
    } else {
      body = `
        <div class="grid lg-cols-2 grid-gap-lg">
          <div class="card">
            <h2 class="card-title">Monthly Medicine &amp; Diagnostic Expenses (Illustrative INR)</h2>
            <p class="card-subtitle" style="margin-bottom:10px;">Scaled from current demo medication courses</p>
            <div class="chart-box chart-box-lg"><canvas id="an-exp-chart"></canvas></div>
          </div>
          <div class="card">
            <h2 class="card-title">Pharmacy Batch Expiry Trends (Demo Network)</h2>
            <p class="card-subtitle" style="margin-bottom:10px;">Inventory batches across all 5 seeded partner pharmacies</p>
            <div class="chart-box chart-box-lg"><canvas id="an-ex-chart"></canvas></div>
          </div>
        </div>
      `;
    }

    return `
      <div class="stack-lg">
        ${UI.sectionHeader({
          title: "Healthcare Analytics",
          description: "Ecosystem-wide insights derived live from the same seeded patient profiles, prescriptions, pharmacist reviews, labs, and pharmacy inventory.",
          badgeHtml: UI.badge("Shared Dataset • Live Recomputed", "teal"),
          actionsHtml: `<div class="segmented">${[7, 30, 90].map((r) => `<button type="button" class="seg-btn${range === r ? " active" : ""}" data-an-range="${r}">${r}D</button>`).join("")}</div>`,
        })}
        ${UI.banner(`All metrics, INR estimates, and expiry buckets are computed from fictional seeded demo records inside the browser.`, "info", true)}

        <div class="grid cols-2 md-cols-3 grid-gap-sm">
          ${UI.kpiCard({ label: "Avg Adherence", value: `${data.overallAdherence}%`, sublabel: `${range}-day window`, iconName: "activity", tone: "green" })}
          ${UI.kpiCard({ label: "Duplicate Alerts", value: data.duplicateAlertCount, sublabel: "Active across family", iconName: "shield-alert", tone: data.duplicateAlertCount ? "red" : "green" })}
          ${UI.kpiCard({ label: "Total Safety Flags", value: data.totalAlerts, sublabel: "All categories", iconName: "alert-triangle", tone: "amber" })}
          ${UI.kpiCard({ label: "Pending Reviews", value: pendingReviews, sublabel: "Pharmacist queue", iconName: "clipboard-check", tone: "blue" })}
          ${UI.kpiCard({ label: "Est. Med Spend", value: formatInr(data.totalEstimatedCourseCost), sublabel: "Illustrative total", iconName: "badge-indian-rupee", tone: "teal" })}
          ${UI.kpiCard({ label: "Lab Follow-Up", value: `${data.labFollowUpPct}%`, sublabel: `${data.labCompleted}/${data.labTotal} reviewed`, iconName: "flask-conical", tone: "slate" })}
        </div>

        ${UI.tabs([
          { id: "overview", label: "Adherence & Activity" },
          { id: "safety", label: "Safety & Reviews" },
          { id: "expenses", label: "Expenses & Expiry" },
        ], tab, "data-an-tab")}
        ${body}
      </div>
    `;
  }

  function bind() {
    document.querySelectorAll("[data-an-range]").forEach((b) => b.addEventListener("click", () => State.setUi({ analyticsRangeDays: Number(b.dataset.anRange) })));
    document.querySelectorAll("[data-an-tab]").forEach((b) => b.addEventListener("click", () => State.setUi({ analyticsTab: b.dataset.anTab })));

    const d = State.getData();
    const range = d.ui.analyticsRangeDays || 30;
    const tab = d.ui.analyticsTab || "overview";
    const data = S.computeAnalyticsData(d, range);

    if (tab === "overview") {
      UI.createChart("an-adh-chart", {
        type: "line",
        data: { labels: data.adherenceTrend.map((x) => x.label), datasets: [{ label: "Adherence %", data: data.adherenceTrend.map((x) => x.adherence), borderColor: "#1463D9", backgroundColor: "rgba(20,99,217,0.16)", fill: true, tension: 0.32, pointRadius: 0, borderWidth: 2.3 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false }, ticks: { color: "#718096", font: { size: 10 }, maxTicksLimit: 8 } }, y: { min: 60, max: 100, grid: { color: "#E8EEF5" }, ticks: { color: "#718096", font: { size: 10 } } } } },
      });
      const pieItems = data.alertTypeCounts.filter((x) => x.value > 0);
      UI.createChart("an-pie-chart", {
        type: "doughnut",
        data: { labels: pieItems.map((x) => x.name), datasets: [{ data: pieItems.map((x) => x.value), backgroundColor: pieItems.map((x) => x.color), borderWidth: 2, borderColor: "#FFFFFF" }] },
        options: { responsive: true, maintainAspectRatio: false, cutout: "58%", plugins: { legend: { position: "bottom", labels: { boxWidth: 12, font: { size: 11 } } } } },
      });
    } else if (tab === "safety") {
      UI.createChart("an-rev-chart", {
        type: "bar",
        data: { labels: data.reviewStatusCounts.map((x) => x.name), datasets: [{ label: "Reviews", data: data.reviewStatusCounts.map((x) => x.count), backgroundColor: data.reviewStatusCounts.map((x) => x.fill), borderRadius: 6, maxBarThickness: 46 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } }, y: { beginAtZero: true, ticks: { stepSize: 1 }, grid: { color: "#E8EEF5" } } } },
      });
    } else {
      UI.createChart("an-exp-chart", {
        type: "bar",
        data: {
          labels: data.monthlyExpenses.map((x) => x.month),
          datasets: [
            { label: "Medicines (₹)", data: data.monthlyExpenses.map((x) => x.brandedInr), backgroundColor: "#1463D9", borderRadius: 4 },
            { label: "Generic Delta (₹)", data: data.monthlyExpenses.map((x) => x.genericSavingsInr), backgroundColor: "#16A36A", borderRadius: 4 },
            { label: "Diagnostics (₹)", data: data.monthlyExpenses.map((x) => x.diagnosticsInr), backgroundColor: "#0EAAA0", borderRadius: 4 },
          ],
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom", labels: { boxWidth: 11, font: { size: 11 } } } }, scales: { x: { grid: { display: false } }, y: { grid: { color: "#E8EEF5" } } } },
      });
      UI.createChart("an-ex-chart", {
        type: "bar",
        data: { labels: data.expiryBuckets.map((x) => x.window), datasets: [{ label: "Batches", data: data.expiryBuckets.map((x) => x.count), backgroundColor: data.expiryBuckets.map((x) => x.fill), borderRadius: 6, maxBarThickness: 46 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } }, y: { beginAtZero: true, ticks: { stepSize: 2 }, grid: { color: "#E8EEF5" } } } },
      });
    }
  }

  global.MedGuardPages = global.MedGuardPages || {};
  global.MedGuardPages["/analytics"] = { render, bind, useShell: true };
})(window);
