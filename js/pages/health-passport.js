/**
 * MEDGUARD 360 — Module 5: Digital Health Passport (#/health-passport)
 */
(function (global) {
  "use strict";

  const { copyToClipboard, escapeHtml, formatCaregiverSummaryText, formatShortDate, getTodayIso } = global.MedGuardUtils;
  const UI = global.MedGuardUI;
  const State = global.MedGuardState;
  const S = global.MedGuardServices;
  const Notify = global.MedGuardNotify;

  let searchQuery = "";
  let fromDate = "";

  function render() {
    const d = State.getData();
    const p = State.getActivePatient();
    const tab = d.ui.passportTab || "timeline";

    const patientRx = d.prescriptions.filter((r) => r.patientId === p.id);
    const patientMeds = d.medications.filter((m) => m.patientId === p.id);
    const patientLabs = d.diagnostics.filter((l) => l.patientId === p.id);
    const patientConsults = d.consultations.filter((c) => c.patientId === p.id);
    const patientDocs = d.uploadedDocuments.filter((x) => x.patientId === p.id);

    const timeline = [];
    patientRx.forEach((rx) => timeline.push({ date: rx.prescriptionDate, type: "Prescription", title: `${rx.doctorNameSnapshot} — ${rx.diagnosisNote}`, subtitle: rx.hospitalSnapshot, badge: rx.source.replace(/_/g, " "), tone: "blue" }));
    patientLabs.forEach((lab) => timeline.push({ date: lab.testDate, type: "Lab Report", title: lab.testName, subtitle: `${lab.labName} • ${lab.summaryNote}`, badge: lab.status.replace(/_/g, " "), tone: "teal" }));
    patientConsults.forEach((c) => timeline.push({ date: c.date, type: "Consultation", title: `${c.doctorName} (${c.specialty})`, subtitle: `${c.chiefComplaint} — ${c.summary}`, badge: "Consultation", tone: "purple" }));
    (p.surgicalHistory || []).forEach((s) => timeline.push({ date: s.date, type: "Surgery", title: s.procedure, subtitle: `${s.hospital} • ${s.surgeon}`, badge: "Surgical", tone: "neutral" }));
    (p.vaccinations || []).forEach((v) => timeline.push({ date: v.date, type: "Vaccination", title: `${v.vaccine} (${v.dose})`, subtitle: v.provider, badge: "Immunization", tone: "success" }));
    patientDocs.forEach((doc) => timeline.push({ date: doc.date, type: "Document", title: doc.title, subtitle: `${doc.fileName}${doc.notes ? ` • ${doc.notes}` : ""}`, badge: "Uploaded Local", tone: "blue" }));

    const q = searchQuery.trim().toLowerCase();
    const filteredTimeline = timeline
      .filter((it) => !fromDate || it.date >= fromDate)
      .filter((it) => !q || it.title.toLowerCase().includes(q) || it.subtitle.toLowerCase().includes(q) || it.type.toLowerCase().includes(q))
      .sort((a, b) => b.date.localeCompare(a.date));

    let body = "";
    if (tab === "timeline") {
      body = `
        <div class="card stack-md">
          <div class="flex-row flex-wrap" style="gap:10px;">
            <div class="search-wrap flex-1" style="min-width:200px;">${UI.icon("search")}<input class="input" id="hp-search" placeholder="Search timeline by doctor, test, vaccine, surgery..." value="${escapeHtml(searchQuery)}" /></div>
            <input type="date" class="input" id="hp-date" style="width:170px;" value="${escapeHtml(fromDate)}" aria-label="Filter from date" />
            ${fromDate ? `<button type="button" class="btn btn-ghost btn-sm" id="hp-date-clear">Clear</button>` : ""}
          </div>
          ${!filteredTimeline.length
            ? UI.emptyState({ iconName: "file-heart", title: "No matching health records", description: "Clear the search or date filter, or add a new consultation record." })
            : `<ul class="timeline" style="margin-left:10px;">
                ${filteredTimeline.map((it) => `
                  <li class="timeline-item">
                    <span class="timeline-dot timeline-dot-blue"></span>
                    <div class="sub-box">
                      <div class="flex-between flex-wrap" style="margin-bottom:4px;">
                        <div class="flex-row">${UI.badge(it.type, it.tone)}<span class="text-xs fw-600 text-muted">${formatShortDate(it.date)}</span></div>
                        <span class="text-xs text-muted" style="text-transform:capitalize;">${escapeHtml(it.badge)}</span>
                      </div>
                      <div class="text-sm fw-700">${escapeHtml(it.title)}</div>
                      <div class="text-xs text-sec" style="margin-top:2px;">${escapeHtml(it.subtitle)}</div>
                    </div>
                  </li>
                `).join("")}
              </ul>`}
        </div>
      `;
    } else if (tab === "summary") {
      body = `
        <div class="grid lg-cols-2 grid-gap-lg">
          <div class="card stack-sm">
            <h3 class="card-title flex-row">${UI.icon("stethoscope")} Medical Conditions</h3>
            ${p.conditions.length ? p.conditions.map((c) => `<div class="sub-box"><div class="flex-between"><strong>${escapeHtml(c.name)}</strong>${UI.badge(c.status, c.status === "active" ? "warning" : "teal")}</div><div class="text-xs text-muted">Diagnosed ${formatShortDate(c.diagnosedDate)}</div>${c.notes ? `<div class="text-xs text-sec" style="margin-top:4px;">${escapeHtml(c.notes)}</div>` : ""}</div>`).join("") : `<p class="text-xs text-muted">None documented.</p>`}
          </div>
          <div class="card stack-sm">
            <h3 class="card-title flex-row">${UI.icon("file-text")} Surgical History</h3>
            ${p.surgicalHistory.length ? p.surgicalHistory.map((s) => `<div class="sub-box"><div class="text-xs fw-700">${escapeHtml(s.procedure)}</div><div class="text-xs text-muted">${formatShortDate(s.date)} • ${escapeHtml(s.hospital)} • ${escapeHtml(s.surgeon)}</div><div class="text-xs text-sec" style="margin-top:4px;">${escapeHtml(s.notes)}</div></div>`).join("") : `<p class="text-xs text-muted">No surgeries recorded.</p>`}
          </div>
          <div class="card stack-sm">
            <h3 class="card-title flex-row">${UI.icon("syringe")} Vaccination Records</h3>
            ${p.vaccinations.length ? p.vaccinations.map((v) => `<div class="sub-box flex-between"><div class="text-xs"><div class="fw-700">${escapeHtml(v.vaccine)}</div><div class="text-muted">${escapeHtml(v.dose)} • ${escapeHtml(v.provider)}</div></div>${UI.badge(formatShortDate(v.date), "success")}</div>`).join("") : `<p class="text-xs text-muted">No vaccinations recorded.</p>`}
          </div>
          <div class="card stack-sm">
            <h3 class="card-title">Family Medical History</h3>
            ${p.familyHistory.length ? p.familyHistory.map((fh) => `<div class="sub-box flex-between text-xs"><strong style="color:#14243A;">${escapeHtml(fh.condition)}</strong>${UI.badge(escapeHtml(fh.relation), "neutral")}</div>`).join("") : `<p class="text-xs text-muted">No family history items recorded.</p>`}
          </div>
        </div>
      `;
    } else if (tab === "prescriptions") {
      body = `
        <div class="grid lg-cols-2 grid-gap-lg">
          ${patientRx.map((rx) => {
            const meds = patientMeds.filter((m) => m.prescriptionId === rx.id);
            return `
              <div class="card stack-sm">
                <div class="flex-between" style="align-items:flex-start;">
                  <div>
                    <div class="flex-row" style="gap:6px;"><span class="font-mono text-xs text-muted">${escapeHtml(rx.id)}</span>${UI.badge(rx.status.replace(/_/g, " "), rx.status === "under_review" ? "warning" : "success")}</div>
                    <div class="text-sm fw-700" style="margin-top:4px;">${escapeHtml(rx.doctorNameSnapshot)}</div>
                    <div class="text-xs text-muted">${escapeHtml(rx.hospitalSnapshot)} • ${formatShortDate(rx.prescriptionDate)}</div>
                  </div>
                  <a href="#/medicine-guardian" class="link-action">Safety Check</a>
                </div>
                <div class="text-xs text-sec">${escapeHtml(rx.diagnosisNote)}</div>
                <div class="divider-top stack-xs">
                  ${meds.map((m) => `<div class="flex-between text-xs"><strong>${escapeHtml(m.brandName)} (${escapeHtml(m.strengthLabel)})</strong><span class="text-muted">${escapeHtml(m.genericName)}</span></div>`).join("")}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
    } else {
      body = !patientDocs.length
        ? UI.emptyState({ iconName: "flask-conical", title: "No uploaded local documents yet", description: "Upload a sample PDF or image — files remain strictly inside your browser session memory.", actionHtml: `<button type="button" class="btn btn-primary btn-sm" id="hp-upload-empty">${UI.icon("upload")} Upload Local Document</button>` })
        : `<div class="grid sm-cols-2 lg-cols-3 grid-gap-lg">
            ${patientDocs.map((doc) => `
              <div class="card stack-sm">
                <div class="flex-between">${UI.badge(doc.category.replace(/_/g, " "), "blue")}<span class="text-xs text-muted">${formatShortDate(doc.date)}</span></div>
                <div class="text-sm fw-700">${escapeHtml(doc.title)}</div>
                <div class="text-xs text-muted truncate">${escapeHtml(doc.fileName)}</div>
                ${doc.fileUrl ? `<button type="button" class="btn btn-outline btn-sm" data-hp-preview="${doc.id}">${UI.icon("eye")} Preview File</button>` : ""}
              </div>
            `).join("")}
          </div>`;
    }

    const readiness = S.calculateHealthReadiness(p, State.getActivePatientAlerts(), d.healthReadings);

    return `
      <div class="stack-lg">
        ${UI.sectionHeader({
          title: "My Health Passport",
          description: `Unified lifetime health record for ${p.fullName} — prescriptions, medicines, lab reports, vaccinations, surgeries, and uploads.`,
          actionsHtml: `
            <button type="button" class="btn btn-outline btn-sm" id="hp-copy-btn">${UI.icon("copy")} Copy Summary</button>
            <button type="button" class="btn btn-outline btn-sm" id="hp-qr-btn">${UI.icon("qr-code")} Emergency QR</button>
            <button type="button" class="btn btn-outline btn-sm" id="hp-pdf-btn">${UI.icon("file-down")} Export PDF</button>
            <button type="button" class="btn btn-teal btn-sm" id="hp-upload-btn">${UI.icon("upload")} Upload Doc</button>
            <button type="button" class="btn btn-primary btn-sm" id="hp-add-btn">${UI.icon("plus")} Add Record</button>
          `,
        })}

        <div class="card">
          <div class="flex-between flex-wrap" style="gap:16px;">
            <div class="flex-row" style="gap:14px;">
              <span class="avatar avatar-xl" style="background:${p.accentColor};">${escapeHtml(p.avatarInitials)}</span>
              <div>
                <div class="flex-row flex-wrap" style="gap:6px;"><h2 style="margin:0;font-size:1.1rem;">${escapeHtml(p.fullName)}</h2>${UI.badge(p.bloodGroup, "danger")}${UI.badge(p.relationshipLabel, "neutral")}${UI.badge(`BMI ${readiness.bmi}`, "blue")}</div>
                <div class="text-xs text-sec" style="margin-top:2px;">${p.age}Y • ${p.gender} • ${p.heightCm} cm / ${p.weightKg} kg • ${escapeHtml(p.city)}, ${escapeHtml(p.state)}</div>
                <div class="font-mono text-xs text-muted">ABHA Demo ID: ${escapeHtml(p.abhaDemoId)} (Fictional)</div>
              </div>
            </div>
            <div class="grid cols-3 grid-gap-sm" style="min-width:260px;">
              <div class="sub-box" style="text-align:center;"><strong style="font-size:1.1rem;">${patientRx.length}</strong><div class="text-xs text-muted">Rx</div></div>
              <div class="sub-box" style="text-align:center;"><strong style="font-size:1.1rem;">${patientMeds.length}</strong><div class="text-xs text-muted">Meds</div></div>
              <div class="sub-box" style="text-align:center;"><strong style="font-size:1.1rem;">${patientLabs.length}</strong><div class="text-xs text-muted">Labs</div></div>
            </div>
          </div>
        </div>

        ${UI.tabs([
          { id: "timeline", label: "Chronological Timeline", count: filteredTimeline.length },
          { id: "summary", label: "Medical & Family History" },
          { id: "prescriptions", label: "Prescriptions & Meds", count: patientRx.length },
          { id: "documents", label: "Uploaded Docs", count: patientDocs.length },
        ], tab, "data-hp-tab")}
        ${body}
      </div>
    `;
  }

  function openAddRecordModal() {
    UI.openModal({
      title: "Add Medical Record / Consultation",
      bodyHtml: `
        <form id="hp-con-form" class="stack-sm">
          <div class="grid sm-cols-2 grid-gap-sm">
            <div><label class="label">Doctor Name</label><input class="input" id="hc-doc" value="Dr. Arvind Mehta" /></div>
            <div><label class="label">Specialty</label><input class="input" id="hc-spec" value="Internal Medicine" /></div>
            <div><label class="label">Hospital / Clinic</label><input class="input" id="hc-hosp" value="Manipal Care Clinic" /></div>
            <div><label class="label">Date</label><input class="input" type="date" id="hc-date" value="${getTodayIso()}" /></div>
          </div>
          <div><label class="label">Chief Complaint / Visit Reason *</label><input class="input" id="hc-comp" required placeholder="e.g., Persistent cough & mild fever" /></div>
          <div><label class="label">Summary Notes *</label><textarea class="textarea" id="hc-sum" required placeholder="Brief visit summary (demo)..."></textarea></div>
          <div class="modal-footer"><button type="button" class="btn btn-outline" id="hc-cancel">Cancel</button><button type="submit" class="btn btn-primary">Save to Passport</button></div>
        </form>
      `,
      onMount(body) {
        body.querySelector("#hc-cancel").addEventListener("click", UI.closeModal);
        body.querySelector("#hp-con-form").addEventListener("submit", (e) => {
          e.preventDefault();
          State.addConsultation({
            doctorName: body.querySelector("#hc-doc").value.trim(),
            specialty: body.querySelector("#hc-spec").value.trim(),
            hospital: body.querySelector("#hc-hosp").value.trim(),
            date: body.querySelector("#hc-date").value,
            chiefComplaint: body.querySelector("#hc-comp").value.trim(),
            summary: body.querySelector("#hc-sum").value.trim(),
          });
          UI.closeModal();
        });
      },
    });
  }

  function openUploadDocModal() {
    UI.openModal({
      title: "Upload Local Health Document",
      subtitle: "Handled strictly in browser memory — no external upload",
      bodyHtml: `
        <form id="hp-doc-form" class="stack-sm">
          <div><label class="label">Document Title *</label><input class="input" id="hd-title" required placeholder="e.g., Chest X-Ray Summary" /></div>
          <div><label class="label">Category</label><select class="select" id="hd-cat"><option value="lab_report">Lab Report</option><option value="prescription">Prescription</option><option value="imaging">Imaging Report</option><option value="discharge">Discharge Summary</option><option value="vaccination">Vaccination</option><option value="other">Other</option></select></div>
          <div><label class="label">File (Image or PDF)</label><input class="file-input" type="file" id="hd-file" accept="image/*,application/pdf" /></div>
          <div><label class="label">Notes (optional)</label><textarea class="textarea" id="hd-notes" rows="2"></textarea></div>
          <div class="modal-footer"><button type="button" class="btn btn-outline" id="hd-cancel">Cancel</button><button type="submit" class="btn btn-primary">Save Document</button></div>
        </form>
      `,
      onMount(body) {
        body.querySelector("#hd-cancel").addEventListener("click", UI.closeModal);
        body.querySelector("#hp-doc-form").addEventListener("submit", (e) => {
          e.preventDefault();
          const f = body.querySelector("#hd-file").files[0] || null;
          State.addDocument({
            title: body.querySelector("#hd-title").value.trim(),
            category: body.querySelector("#hd-cat").value,
            date: getTodayIso(),
            fileName: f ? f.name : "demo-note.txt",
            fileUrl: f ? URL.createObjectURL(f) : undefined,
            mimeType: f ? f.type : undefined,
            notes: body.querySelector("#hd-notes").value.trim() || undefined,
          });
          UI.closeModal();
        });
      },
    });
  }

  function bind() {
    document.querySelectorAll("[data-hp-tab]").forEach((btn) => {
      btn.addEventListener("click", () => State.setUi({ passportTab: btn.dataset.hpTab }));
    });
    const sEl = document.getElementById("hp-search");
    if (sEl) sEl.addEventListener("input", () => {
      searchQuery = sEl.value;
      const pos = sEl.selectionStart;
      global.MedGuardRouter.rerender();
      const next = document.getElementById("hp-search");
      if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch { /* ignore */ } }
    });
    const dtEl = document.getElementById("hp-date");
    if (dtEl) dtEl.addEventListener("change", () => { fromDate = dtEl.value; global.MedGuardRouter.rerender(); });
    const dtClr = document.getElementById("hp-date-clear");
    if (dtClr) dtClr.addEventListener("click", () => { fromDate = ""; global.MedGuardRouter.rerender(); });

    const copyBtn = document.getElementById("hp-copy-btn");
    if (copyBtn) copyBtn.addEventListener("click", async () => {
      const txt = formatCaregiverSummaryText(State.getActivePatient(), State.getData().medications, State.getActivePatientAlerts());
      const ok = await copyToClipboard(txt);
      if (ok) Notify.success("Caregiver summary copied to clipboard.");
      else Notify.error("Clipboard copy blocked by browser.");
    });

    const pdfBtn = document.getElementById("hp-pdf-btn");
    if (pdfBtn) pdfBtn.addEventListener("click", () => {
      const ok = S.exportHealthPassportPdf({ patient: State.getActivePatient(), medications: State.getData().medications, diagnostics: State.getData().diagnostics });
      if (ok) Notify.success("Downloaded Health Passport summary PDF.");
    });

    const qrBtn = document.getElementById("hp-qr-btn");
    if (qrBtn) qrBtn.addEventListener("click", async () => {
      const p = State.getActivePatient();
      const url = await S.generateEmergencyQrDataUrl(JSON.stringify({ demo: true, app: "MEDGUARD 360", patient: p.fullName, bloodGroup: p.bloodGroup, allergies: p.allergies.map((a) => a.substance), abhaDemoId: p.abhaDemoId }));
      UI.openModal({
        title: "Simulated Emergency QR Profile",
        size: "sm",
        bodyHtml: `<div style="text-align:center;" class="stack-sm">
          ${url ? `<div class="qr-frame"><img src="${url}" alt="Demo Emergency QR" /></div>` : `<div class="text-xs text-muted">QRCode.js library unavailable.</div>`}
          <div class="text-sm fw-700">${escapeHtml(p.fullName)} • Blood Group ${escapeHtml(p.bloodGroup)}</div>
          <p class="text-xs text-muted" style="margin:0;">Demo QR generated offline using fictional sample data.</p>
          <a href="#/emergency-profile" class="btn btn-primary btn-sm" id="hp-open-em">Open Full Emergency Profile</a>
        </div>`,
        onMount(body) { const l = body.querySelector("#hp-open-em"); if (l) l.addEventListener("click", UI.closeModal); },
      });
    });

    const addBtn = document.getElementById("hp-add-btn");
    if (addBtn) addBtn.addEventListener("click", openAddRecordModal);
    const up1 = document.getElementById("hp-upload-btn");
    const up2 = document.getElementById("hp-upload-empty");
    if (up1) up1.addEventListener("click", openUploadDocModal);
    if (up2) up2.addEventListener("click", openUploadDocModal);

    document.querySelectorAll("[data-hp-preview]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const doc = State.getData().uploadedDocuments.find((x) => x.id === btn.dataset.hpPreview);
        if (!doc || !doc.fileUrl) return;
        UI.openModal({
          title: doc.title,
          size: "lg",
          bodyHtml: doc.mimeType && doc.mimeType.startsWith("image/")
            ? `<img src="${doc.fileUrl}" alt="${escapeHtml(doc.title)}" style="max-height:70vh;margin:0 auto;border-radius:12px;" />`
            : `<iframe src="${doc.fileUrl}" style="width:100%;height:65vh;border:1px solid #E2E8F0;border-radius:12px;" title="${escapeHtml(doc.title)}"></iframe>`,
        });
      });
    });
  }

  global.MedGuardPages = global.MedGuardPages || {};
  global.MedGuardPages["/health-passport"] = { render, bind, useShell: true };
})(window);
