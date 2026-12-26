/**
 * MEDGUARD 360 — Module 3: AI Prescription Scanner (#/prescription-scanner)
 */
(function (global) {
  "use strict";

  const { escapeHtml, getTodayIso, SLOT_META, uid } = global.MedGuardUtils;
  const UI = global.MedGuardUI;
  const State = global.MedGuardState;
  const S = global.MedGuardServices;
  const Notify = global.MedGuardNotify;
  const PRESETS = global.MedGuardData.SAMPLE_PRESCRIPTION_PRESETS;

  // Ephemeral module-scoped state (in-memory only)
  const local = {
    previewUrl: null,
    fileName: "",
    isScanning: false,
    scanProgress: 0,
    scanStatusLabel: "",
    ocrRawText: "",
    ocrWarning: null,
    ocrMode: "demo_preset",
    doctorName: "Dr. Kavita Rao",
    doctorId: "doc-rao",
    hospital: "Aster Valley Hospital",
    diagnosisNote: "",
    rxDate: getTodayIso(),
    items: [],
    editingId: null,
    savedSummary: null,
  };

  function rerenderIfHere() {
    if (global.MedGuardRouter && global.MedGuardRouter.getCurrentRoute() === "/prescription-scanner") {
      global.MedGuardRouter.rerender();
    }
  }

  async function loadPreset(presetId) {
    const preset = PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    local.savedSummary = null;
    local.ocrWarning = null;
    local.previewUrl = preset.imageSvgDataUrl;
    local.fileName = `${preset.id}.svg`;
    local.doctorName = preset.doctorName;
    local.doctorId = preset.doctorId;
    local.hospital = preset.hospital;
    local.diagnosisNote = preset.diagnosisNote;
    local.rxDate = preset.prescriptionDate;
    local.ocrMode = "demo_preset";
    local.editingId = null;

    local.isScanning = true;
    local.scanProgress = 22;
    local.scanStatusLabel = "Analyzing prescription layout (simulated preview)...";
    rerenderIfHere();
    await new Promise((r) => setTimeout(r, 340));
    local.scanProgress = 64;
    local.scanStatusLabel = "Extracting medicine brands and matching demo catalogue...";
    rerenderIfHere();
    await new Promise((r) => setTimeout(r, 360));
    local.scanProgress = 95;
    local.scanStatusLabel = "Checking active ingredient mappings...";
    rerenderIfHere();
    await new Promise((r) => setTimeout(r, 220));
    local.isScanning = false;
    local.scanProgress = 100;

    local.ocrRawText = preset.ocrRawText;
    local.items = preset.extractedItems.map((e) => ({ ...e, id: uid("ext"), activeIngredients: (e.activeIngredients || []).map((i) => ({ ...i })), timesOfDay: [...(e.timesOfDay || [])], uncertainFields: [...(e.uncertainFields || [])] }));
    if (local.items.some((i) => i.needsManualVerification)) {
      local.ocrWarning = "Low OCR confidence detected on handwritten lines. Uncertain dosages were intentionally left blank — please verify manually before confirming.";
    }
    Notify.success(`Loaded "${preset.title}"`, `${local.items.length} item(s) extracted.`);
    rerenderIfHere();
  }

  async function processUploadedFile(file) {
    if (!file || !file.type.startsWith("image/")) {
      Notify.error("Please select a PNG, JPG, or WEBP prescription image.");
      return;
    }
    local.savedSummary = null;
    local.ocrWarning = null;
    local.previewUrl = URL.createObjectURL(file);
    local.fileName = file.name;
    local.ocrMode = "tesseract_browser";
    local.isScanning = true;
    local.scanProgress = 6;
    local.scanStatusLabel = "Starting local browser OCR...";
    rerenderIfHere();

    const res = await S.runBrowserOcr(local.previewUrl, State.getData().catalogue, (pct, lbl) => {
      local.scanProgress = pct;
      local.scanStatusLabel = lbl;
      const fill = document.getElementById("scan-progress-fill");
      const txt = document.getElementById("scan-status-txt");
      const num = document.getElementById("scan-progress-num");
      if (fill) fill.style.width = `${pct}%`;
      if (txt) txt.textContent = lbl;
      if (num) num.textContent = `${pct}%`;
    });

    local.isScanning = false;
    local.ocrRawText = res.rawText;
    local.ocrWarning = res.warning;
    local.items = res.extractedItems;
    Notify.info("Local browser OCR finished.", res.warning ? "Please verify uncertain fields manually." : `Mapped ${res.extractedItems.length} medicine line(s).`);
    rerenderIfHere();
  }

  function render() {
    const patient = State.getActivePatient();

    return `
      <div class="stack-lg">
        ${UI.sectionHeader({
          title: "Prescription Scanner",
          description: `Upload a prescription image or load a sample slip to run browser-side OCR (Tesseract.js), verify active ingredients, and merge directly into ${patient.fullName}'s unified profile.`,
          badgeHtml: UI.badge("Browser-Side OCR • Simulated AI Mapping", "teal"),
        })}

        ${UI.banner(`<strong>Local Prototype Notice:</strong> Images never leave your browser. Brand-to-ingredient mapping uses the seeded demo catalogue only; low-confidence handwriting triggers an uncertainty warning without inventing dosages.`, "info", true)}

        ${local.savedSummary ? `
          <div class="${local.savedSummary.totalActiveAlerts > 0 ? "sub-box-danger" : "sub-box-success"}" style="padding:16px 18px;">
            <div class="flex-between flex-wrap" style="gap:12px;">
              <div>
                <div class="text-sm fw-700">${local.savedSummary.addedCount} medicine(s) saved to ${escapeHtml(patient.fullName)}&rsquo;s Health Profile (${escapeHtml(local.savedSummary.prescriptionId)})</div>
                <div class="text-xs" style="margin-top:3px;">
                  ${local.savedSummary.newAlerts > 0
                    ? `${local.savedSummary.newAlerts} NEW safety flag(s) detected and queued for pharmacist review!`
                    : local.savedSummary.totalActiveAlerts > 0
                    ? `Combined profile has ${local.savedSummary.totalActiveAlerts} active safety alert(s)${local.savedSummary.duplicateIngredients.length ? ` (including duplicate active ingredient: ${escapeHtml(local.savedSummary.duplicateIngredients.join(", "))})` : ""}.`
                    : "Combined medication check ran — no known sample alerts triggered."}
                </div>
              </div>
              <div class="flex-row">
                <a href="#/medicine-guardian" class="btn ${local.savedSummary.totalActiveAlerts > 0 ? "btn-danger" : "btn-primary"} btn-sm">Open Medicine Guardian ${UI.icon("arrow-right")}</a>
                <a href="#/health-passport" class="btn btn-outline btn-sm">View Health Passport</a>
              </div>
            </div>
          </div>
        ` : ""}

        <div class="card">
          <div class="flex-between flex-wrap" style="margin-bottom:12px;">
            <div class="flex-row">${UI.icon("sparkles")}<h2 class="card-title">One-Click Sample Demo Prescriptions &amp; Real PNG OCR Test</h2></div>
            <div class="flex-row flex-wrap" style="gap:6px;">
              <button type="button" class="btn btn-teal btn-sm" id="rx-live-png-ocr">${UI.icon("scan-line")} Run Live Tesseract OCR on Sample PNG</button>
              <a href="assets/sample-prescription-dolo-crocin.png" download="sample-prescription-dolo-crocin.png" class="btn btn-outline btn-sm">${UI.icon("download")} Download PNG</a>
            </div>
          </div>
          <div class="grid sm-cols-2 lg-cols-4 grid-gap-sm">
            ${PRESETS.map((p) => `
              <button type="button" class="selectable-card" data-load-preset="${p.id}">
                <div style="margin-bottom:6px;">${UI.badge(escapeHtml(p.badge), p.badgeVariant)}</div>
                <div class="text-xs fw-700">${escapeHtml(p.title)}</div>
                <div class="text-xs text-muted" style="margin-top:3px;font-size:0.7rem;">${escapeHtml(p.subtitle)}</div>
              </button>
            `).join("")}
          </div>
        </div>

        <div class="grid lg-cols-12 grid-gap-lg">
          <!-- Left: Upload + Metadata -->
          <div class="card lg-span-5 stack-md">
            <h2 class="card-title">1. Upload &amp; Scan Image</h2>
            <input type="file" id="rx-file-input" accept="image/*" style="display:none;" />
            <input type="file" id="rx-cam-input" accept="image/*" capture="environment" style="display:none;" />

            <div class="dropzone" id="rx-dropzone">
              ${local.previewUrl
                ? `<img src="${local.previewUrl}" alt="Prescription preview" />
                   ${local.isScanning ? `
                     <div class="scan-overlay">
                       <div class="scan-line"></div>
                       <div class="scan-status-box">
                         <div class="text-xs fw-700" id="scan-status-txt">${escapeHtml(local.scanStatusLabel)}</div>
                         <div class="progress-track" style="margin-top:8px;height:6px;"><div class="progress-fill progress-fill-blue" id="scan-progress-fill" style="width:${local.scanProgress}%;"></div></div>
                         <div class="text-xs fw-700 text-primary-blue tabular-nums" id="scan-progress-num" style="margin-top:4px;">${local.scanProgress}%</div>
                       </div>
                     </div>
                   ` : ""}`
                : `<div class="dropzone-empty">
                     <div class="empty-icon" style="margin:0 auto 12px;">${UI.icon("file-image")}</div>
                     <div class="text-sm fw-700">Drag &amp; drop a prescription image here</div>
                     <div class="text-xs text-muted" style="margin-top:4px;">PNG, JPG, or WEBP — processed locally with Tesseract.js</div>
                   </div>`}
            </div>

            <div class="grid cols-2 grid-gap-sm">
              <button type="button" class="btn btn-outline btn-sm" id="rx-upload-btn">${UI.icon("upload")} Upload Image</button>
              <button type="button" class="btn btn-outline btn-sm" id="rx-cam-btn">${UI.icon("camera")} Camera Capture</button>
            </div>

            <div class="divider-top stack-sm">
              <div class="text-xs fw-700">Prescription Metadata</div>
              <div class="grid sm-cols-2 grid-gap-sm">
                <div><label class="label" for="rx-doc-inp">Prescribing Doctor</label><input class="input" id="rx-doc-inp" value="${escapeHtml(local.doctorName)}" /></div>
                <div><label class="label" for="rx-date-inp">Prescription Date</label><input class="input" type="date" id="rx-date-inp" value="${escapeHtml(local.rxDate)}" /></div>
              </div>
              <div><label class="label" for="rx-hosp-inp">Hospital / Clinic</label><input class="input" id="rx-hosp-inp" value="${escapeHtml(local.hospital)}" /></div>
              <div><label class="label" for="rx-diag-inp">Visit Note / Reason</label><input class="input" id="rx-diag-inp" value="${escapeHtml(local.diagnosisNote)}" placeholder="e.g., Acute neck pain, viral fever" /></div>
            </div>

            ${local.ocrRawText ? `
              <div class="divider-top">
                <div class="text-xs fw-700 text-muted" style="margin-bottom:6px;text-transform:uppercase;">Raw OCR Text (${local.ocrMode === "tesseract_browser" ? "Tesseract.js" : "Demo Preset"})</div>
                <pre class="ocr-raw-pre">${escapeHtml(local.ocrRawText)}</pre>
              </div>
            ` : ""}
          </div>

          <!-- Right: Extracted Medicines -->
          <div class="card lg-span-7" style="display:flex;flex-direction:column;justify-content:space-between;">
            <div class="stack-md">
              <div class="flex-between flex-wrap">
                <div>
                  <h2 class="card-title">2. Review &amp; Confirm Extracted Medicines</h2>
                  <p class="card-subtitle">Edit uncertain fields and map brands to verified active ingredients before adding.</p>
                </div>
                <button type="button" class="btn btn-outline btn-sm" id="rx-add-row">${UI.icon("plus")} Add Row</button>
              </div>

              ${local.ocrWarning ? UI.banner(`<strong>Uncertainty Warning:</strong> ${escapeHtml(local.ocrWarning)}`, "warning", true) : ""}

              ${local.items.length === 0
                ? `<div class="empty-state" style="padding:58px 20px;">
                     <div class="empty-icon">${UI.icon("scan-line")}</div>
                     <h3>No extracted medicines yet</h3>
                     <p>Choose a sample demo prescription above, upload an image, or click “Add Row” to enter medicines manually.</p>
                   </div>`
                : `<div class="stack-sm">
                    ${local.items.map((it) => {
                      const isEdit = local.editingId === it.id;
                      const lowConf = it.confidence < 0.75 || it.needsManualVerification;
                      return `
                        <div class="${lowConf && !it.confirmed ? "sub-box-warning" : "sub-box"}" style="padding:14px;">
                          <div class="flex-between flex-wrap" style="margin-bottom:10px;gap:6px;">
                            <div class="flex-row flex-wrap" style="gap:6px;">
                              ${UI.badge(it.confirmed ? "Confirmed" : lowConf ? "Verify Manually" : "Ready", it.confirmed ? "success" : lowConf ? "warning" : "blue")}
                              ${UI.badge(`Confidence ${Math.round(it.confidence * 100)}%`, "neutral")}
                              ${it.uncertainFields.length && !it.confirmed ? `<span class="text-xs fw-600" style="color:#A86910;">Check: ${escapeHtml(it.uncertainFields.join(", "))}</span>` : ""}
                            </div>
                            <div class="flex-row" style="gap:4px;">
                              <button type="button" class="btn btn-ghost btn-sm" data-rx-edit="${it.id}">${UI.icon("edit-3")} ${isEdit ? "Done" : "Edit"}</button>
                              <button type="button" class="btn ${it.confirmed ? "btn-teal" : "btn-outline"} btn-sm" data-rx-confirm="${it.id}">${UI.icon("check")} ${it.confirmed ? "Confirmed" : "Confirm"}</button>
                              <button type="button" class="btn btn-ghost btn-icon" data-rx-del="${it.id}" aria-label="Remove">${UI.icon("trash-2")}</button>
                            </div>
                          </div>

                          ${!isEdit ? `
                            <div class="grid sm-cols-4 grid-gap-sm text-xs">
                              <div><div class="text-muted">Brand</div><div class="fw-700" style="color:#14243A;">${escapeHtml(it.brandName || "— (enter manually)")}</div></div>
                              <div><div class="text-muted">Active Ingredient</div><div class="fw-600 text-teal">${escapeHtml(it.genericName || "— (unverified)")}</div></div>
                              <div><div class="text-muted">Strength / Form</div><div class="fw-600">${escapeHtml(it.strengthLabel || "Unspecified")} • ${escapeHtml(it.dosageForm)}</div></div>
                              <div><div class="text-muted">Frequency</div><div>${escapeHtml(it.frequencyLabel)}</div></div>
                            </div>
                          ` : `
                            <div class="stack-sm divider-top" data-edit-box="${it.id}">
                              <div class="grid sm-cols-2 grid-gap-sm">
                                <div>
                                  <label class="label">Brand Name</label>
                                  <div class="flex-row" style="gap:6px;">
                                    <input class="input" data-fld="brandName" data-id="${it.id}" value="${escapeHtml(it.brandName)}" placeholder="e.g., Dolo 650" />
                                    <button type="button" class="btn btn-secondary btn-sm" data-rx-map="${it.id}">Map</button>
                                  </div>
                                </div>
                                <div><label class="label">Active Ingredient / Generic</label><input class="input" data-fld="genericName" data-id="${it.id}" value="${escapeHtml(it.genericName)}" placeholder="e.g., Paracetamol" /></div>
                                <div><label class="label">Strength</label><input class="input" data-fld="strengthLabel" data-id="${it.id}" value="${escapeHtml(it.strengthLabel)}" placeholder="e.g., 650 mg" /></div>
                                <div>
                                  <label class="label">Dosage Form</label>
                                  <select class="select" data-fld="dosageForm" data-id="${it.id}">
                                    ${["Tablet", "Capsule", "Syrup", "Injection", "Inhaler", "Drops"].map((f) => `<option${it.dosageForm === f ? " selected" : ""}>${f}</option>`).join("")}
                                  </select>
                                </div>
                                <div><label class="label">Frequency</label><input class="input" data-fld="frequencyLabel" data-id="${it.id}" value="${escapeHtml(it.frequencyLabel)}" /></div>
                                <div><label class="label">Duration (Days)</label><input class="input" type="number" min="1" max="365" data-fld="durationDays" data-id="${it.id}" value="${it.durationDays ?? ""}" placeholder="Unspecified" /></div>
                              </div>
                              <div>
                                <span class="label">Time Slots</span>
                                <div class="flex-row flex-wrap">
                                  ${["morning", "afternoon", "evening", "night"].map((s) => `<button type="button" class="slot-pill${(it.timesOfDay || []).includes(s) ? " active" : ""}" data-rx-slot="${s}" data-id="${it.id}">${SLOT_META[s].label}</button>`).join("")}
                                </div>
                              </div>
                            </div>
                          `}
                          <div class="font-mono text-xs text-muted truncate" style="margin-top:8px;font-size:0.68rem;">Source: ${escapeHtml(it.rawText)}</div>
                        </div>
                      `;
                    }).join("")}
                  </div>`}
            </div>

            <div class="flex-between flex-wrap divider-top" style="margin-top:18px;gap:10px;">
              <span class="text-xs text-sec">Target profile: <strong style="color:#14243A;">${escapeHtml(patient.fullName)}</strong> (${escapeHtml(patient.relationshipLabel)})</span>
              <div class="flex-row flex-wrap">
                <button type="button" class="btn btn-outline" id="rx-save-profile" ${!local.items.length || local.isScanning ? "disabled" : ""}>Add to Health Profile</button>
                <button type="button" class="btn btn-primary" id="rx-save-check" ${!local.items.length || local.isScanning ? "disabled" : ""}>Run Medicine Safety Check ${UI.icon("arrow-right")}</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function saveScanned() {
    if (!local.items.length) { Notify.error("Scan or add at least one medicine first."); return; }
    if (local.items.some((i) => !String(i.brandName || "").trim())) {
      Notify.error("Every medicine row needs a brand name before saving.");
      return;
    }
    const catalogue = State.getData().catalogue;
    const normalized = local.items.map((it) => {
      const cat = catalogue.find((c) => c.id === it.catalogueId);
      const ings = it.activeIngredients && it.activeIngredients.length
        ? it.activeIngredients
        : cat ? cat.activeIngredients.map((i) => ({ ...i }))
        : (it.genericName && !it.genericName.toLowerCase().includes("manual")
            ? it.genericName.split("+").map((n) => ({ name: n.trim(), unit: "mg", classTag: "manual-verified" })).filter((x) => x.name)
            : []);
      return { ...it, activeIngredients: ings, confirmed: true };
    });

    const result = State.addScannedPrescription({
      doctorName: local.doctorName.trim() || "External Doctor",
      doctorId: local.doctorId,
      hospital: local.hospital.trim() || "Clinic / Hospital",
      prescriptionDate: local.rxDate,
      diagnosisNote: local.diagnosisNote,
      imageUrl: local.previewUrl || undefined,
      fileName: local.fileName || "uploaded-rx",
      ocrRawText: local.ocrRawText,
      ocrMode: local.ocrMode,
      items: normalized,
    });

    local.savedSummary = {
      prescriptionId: result.prescriptionId,
      addedCount: result.addedMedicationCount,
      newAlerts: result.newAlertsCount,
      totalActiveAlerts: result.totalActiveAlertsCount,
      duplicateIngredients: result.duplicateIngredients,
    };
    local.items = [];
    local.editingId = null;
    rerenderIfHere();
  }

  function bind() {
    document.querySelectorAll("[data-load-preset]").forEach((btn) => {
      btn.addEventListener("click", () => loadPreset(btn.dataset.loadPreset));
    });

    const livePngBtn = document.getElementById("rx-live-png-ocr");
    if (livePngBtn) livePngBtn.addEventListener("click", async () => {
      try {
        const resp = await fetch("assets/sample-prescription-dolo-crocin.png");
        const blob = await resp.blob();
        const file = new File([blob], "sample-prescription-dolo-crocin.png", { type: "image/png" });
        processUploadedFile(file);
      } catch (err) {
        Notify.error("Could not load sample PNG for live OCR.", err && err.message ? err.message : "");
      }
    });

    const fileInput = document.getElementById("rx-file-input");
    const camInput = document.getElementById("rx-cam-input");
    const upBtn = document.getElementById("rx-upload-btn");
    const camBtn = document.getElementById("rx-cam-btn");
    const dz = document.getElementById("rx-dropzone");

    if (upBtn && fileInput) upBtn.addEventListener("click", () => fileInput.click());
    if (camBtn && camInput) camBtn.addEventListener("click", () => camInput.click());
    if (fileInput) fileInput.addEventListener("change", () => { if (fileInput.files && fileInput.files[0]) processUploadedFile(fileInput.files[0]); });
    if (camInput) camInput.addEventListener("change", () => { if (camInput.files && camInput.files[0]) processUploadedFile(camInput.files[0]); });
    if (dz) {
      dz.addEventListener("dragover", (e) => { e.preventDefault(); dz.classList.add("dragging"); });
      dz.addEventListener("dragleave", () => dz.classList.remove("dragging"));
      dz.addEventListener("drop", (e) => {
        e.preventDefault();
        dz.classList.remove("dragging");
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) processUploadedFile(e.dataTransfer.files[0]);
      });
    }

    const bindMeta = (id, key) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("input", () => { local[key] = el.value; });
    };
    bindMeta("rx-doc-inp", "doctorName");
    bindMeta("rx-date-inp", "rxDate");
    bindMeta("rx-hosp-inp", "hospital");
    bindMeta("rx-diag-inp", "diagnosisNote");

    const addRow = document.getElementById("rx-add-row");
    if (addRow) addRow.addEventListener("click", () => {
      const row = { id: uid("ext"), rawText: "Manual entry", brandName: "", genericName: "", activeIngredients: [], strengthLabel: "", dosageForm: "Tablet", frequencyLabel: "As prescribed", timesOfDay: ["morning"], durationDays: 5, instructions: "After food", confidence: 1, needsManualVerification: false, confirmed: false, uncertainFields: [] };
      local.items.push(row);
      local.editingId = row.id;
      rerenderIfHere();
    });

    document.querySelectorAll("[data-rx-edit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        local.editingId = local.editingId === btn.dataset.rxEdit ? null : btn.dataset.rxEdit;
        rerenderIfHere();
      });
    });

    document.querySelectorAll("[data-rx-confirm]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = local.items.find((x) => x.id === btn.dataset.rxConfirm);
        if (item) { item.confirmed = !item.confirmed; item.needsManualVerification = false; rerenderIfHere(); }
      });
    });

    document.querySelectorAll("[data-rx-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        local.items = local.items.filter((x) => x.id !== btn.dataset.rxDel);
        rerenderIfHere();
      });
    });

    document.querySelectorAll("[data-fld]").forEach((el) => {
      const handler = () => {
        const item = local.items.find((x) => x.id === el.dataset.id);
        if (!item) return;
        const k = el.dataset.fld;
        if (k === "durationDays") item.durationDays = el.value ? Number(el.value) : undefined;
        else item[k] = el.value;
        if (k === "genericName") {
          item.activeIngredients = el.value.split("+").map((p) => ({ name: p.trim(), unit: "mg", classTag: "manual" })).filter((x) => x.name);
        }
      };
      el.addEventListener("input", handler);
      el.addEventListener("change", handler);
    });

    document.querySelectorAll("[data-rx-map]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = local.items.find((x) => x.id === btn.dataset.rxMap);
        if (!item) return;
        const match = S.matchMedicineInCatalogue(item.brandName, State.getData().catalogue);
        if (!match.item) { Notify.warning("No confident match found in demo catalogue."); return; }
        item.brandName = match.item.brandName;
        item.catalogueId = match.item.id;
        item.genericName = match.item.genericName;
        item.activeIngredients = match.item.activeIngredients.map((i) => ({ ...i }));
        item.strengthLabel = match.item.strengthLabel;
        item.dosageForm = match.item.dosageForm;
        item.confidence = Math.max(match.confidence, 0.9);
        item.needsManualVerification = false;
        item.uncertainFields = [];
        Notify.success(`Mapped "${item.brandName}" → ${match.item.genericName}`);
        rerenderIfHere();
      });
    });

    document.querySelectorAll("[data-rx-slot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = local.items.find((x) => x.id === btn.dataset.id);
        if (!item) return;
        const s = btn.dataset.rxSlot;
        item.timesOfDay = item.timesOfDay.includes(s) ? item.timesOfDay.filter((x) => x !== s) : [...item.timesOfDay, s];
        btn.classList.toggle("active", item.timesOfDay.includes(s));
      });
    });

    const save1 = document.getElementById("rx-save-profile");
    const save2 = document.getElementById("rx-save-check");
    if (save1) save1.addEventListener("click", saveScanned);
    if (save2) save2.addEventListener("click", saveScanned);
  }

  global.MedGuardPages = global.MedGuardPages || {};
  global.MedGuardPages["/prescription-scanner"] = { render, bind, useShell: true };
})(window);
