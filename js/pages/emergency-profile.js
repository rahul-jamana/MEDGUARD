/**
 * MEDGUARD 360 — Module 13: Emergency Health Profile (#/emergency-profile)
 */
(function (global) {
  "use strict";

  const { escapeHtml } = global.MedGuardUtils;
  const UI = global.MedGuardUI;
  const State = global.MedGuardState;
  const S = global.MedGuardServices;
  const Notify = global.MedGuardNotify;

  function render() {
    const d = State.getData();
    const p = State.getActivePatient();
    const priv = p.emergencyPrivacy;
    const activeMeds = d.medications.filter((m) => m.patientId === p.id && (m.status === "active" || m.status === "pending_review"));

    return `
      <div class="stack-lg">
        ${UI.sectionHeader({
          title: "Emergency Health Profile",
          description: `Rapid-access emergency summary card and offline-generated QR code for ${p.fullName}.`,
          badgeHtml: UI.badge("DEMO QR • Fictional Data", "danger"),
          actionsHtml: `<button type="button" class="btn btn-danger btn-sm" id="em-pdf-btn">${UI.icon("file-down")} Download Emergency Card PDF</button>`,
        })}
        ${UI.banner(`<strong>Prototype Notice:</strong> This QR code encodes <strong>fictional demonstration data only</strong>. Do not rely on this prototype card during a real medical emergency.`, "danger", true)}

        <div class="grid lg-cols-12 grid-gap-lg">
          <div class="lg-span-8">
            <div class="emergency-card">
              <div class="emergency-banner">
                <div class="flex-row" style="gap:10px;">
                  ${UI.icon("siren")}
                  <div>
                    <div class="fw-700" style="font-size:0.92rem;letter-spacing:0.02em;">EMERGENCY HEALTH PROFILE — ${escapeHtml(p.fullName.toUpperCase())}</div>
                    <div style="font-size:0.72rem;opacity:0.92;">${p.age}Y / ${escapeHtml(p.gender)} • ABHA Demo: ${escapeHtml(p.abhaDemoId)}</div>
                  </div>
                </div>
                <span style="background:rgba(255,255,255,0.22);padding:5px 12px;border-radius:999px;font-size:0.78rem;font-weight:700;">Blood Group: ${escapeHtml(p.bloodGroup)}</span>
              </div>
              <div class="stack-md" style="padding:20px;">
                <div class="sub-box-warning">
                  <div class="text-xs fw-700 flex-row" style="margin-bottom:6px;text-transform:uppercase;">${UI.icon("shield-alert")} Known Allergies</div>
                  ${p.allergies.length ? `<div class="flex-row flex-wrap">${p.allergies.map((a) => UI.badge(`${escapeHtml(a.substance)} — ${escapeHtml(a.reaction)}`, a.severity === "severe" ? "danger" : "warning")).join("")}</div>` : `<div class="text-sm fw-700">No allergies recorded in demo profile.</div>`}
                </div>
                <div class="grid md-cols-2 grid-gap-sm">
                  <div class="sub-box">
                    <div class="text-xs fw-700" style="margin-bottom:8px;">Important Medical Conditions</div>
                    ${!priv.showConditions ? `<span class="text-xs text-muted" style="font-style:italic;">Hidden by privacy controls</span>` : p.conditions.length ? p.conditions.map((c) => `<div class="text-xs" style="margin-bottom:4px;">• ${escapeHtml(c.name)} (${escapeHtml(c.status)})</div>`).join("") : `<span class="text-xs text-muted">None documented</span>`}
                  </div>
                  <div class="sub-box">
                    <div class="text-xs fw-700" style="margin-bottom:8px;">Emergency Contacts</div>
                    ${!priv.showContacts ? `<span class="text-xs text-muted" style="font-style:italic;">Hidden by privacy controls</span>` : p.emergencyContacts.map((ec) => `<div class="flex-between text-xs" style="margin-bottom:6px;"><div><div class="fw-700">${escapeHtml(ec.name)} (${escapeHtml(ec.relationship)})</div><div class="text-primary-blue fw-600">${escapeHtml(ec.phone)}</div></div>${ec.isPrimary ? UI.badge("Primary", "blue") : ""}</div>`).join("")}
                  </div>
                </div>
                <div class="sub-box">
                  <div class="text-xs fw-700 flex-row" style="margin-bottom:8px;">${UI.icon("pill")} Active &amp; Emergency Medicines</div>
                  ${!priv.showMedicines ? `<span class="text-xs text-muted" style="font-style:italic;">Hidden by privacy controls</span>` : `<div class="grid sm-cols-2 grid-gap-sm">${activeMeds.map((m) => `<div class="sub-box-white text-xs"><div class="fw-700">${escapeHtml(m.brandName)}</div><div class="text-teal">${escapeHtml(m.genericName)} • ${escapeHtml(m.strengthLabel)}</div></div>`).join("")}</div>`}
                </div>
                ${priv.showNotes ? `<div class="sub-box-blue text-xs"><strong style="display:block;margin-bottom:4px;">Critical Clinical Notes (Demo)</strong>${escapeHtml(p.emergencyNotes)}</div>` : ""}
              </div>
            </div>
          </div>

          <div class="lg-span-4 stack-md">
            <div class="card stack-sm" style="text-align:center;">
              <div class="text-sm fw-700 flex-row" style="justify-content:center;">${UI.icon("qr-code")} Offline Generated QR Code</div>
              <div class="qr-frame" id="em-qr-box"><span class="text-xs text-muted">Generating QR...</span></div>
              <p class="text-xs text-muted" style="margin:0;">Updates live when privacy toggles change. Encodes fictional demo JSON only via QRCode.js.</p>
            </div>
            <div class="card stack-sm">
              <div class="text-sm fw-700 flex-row">${UI.icon("lock")} QR Visibility Controls</div>
              ${[
                { k: "showConditions", lbl: "Show Medical Conditions" },
                { k: "showMedicines", lbl: "Show Active Medicines" },
                { k: "showContacts", lbl: "Show Emergency Contacts" },
                { k: "showNotes", lbl: "Show Critical Clinical Notes" },
              ].map((row) => `<div class="flex-between text-xs"><span class="fw-600">${row.lbl}</span>${UI.switchBtn(priv[row.k], `data-em-priv="${row.k}"`, row.lbl)}</div>`).join("")}
              <div class="divider-top text-xs text-muted">Allergies and Blood Group stay visible by default.</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function bind() {
    const p = State.getActivePatient();
    const activeMeds = State.getData().medications.filter((m) => m.patientId === p.id && (m.status === "active" || m.status === "pending_review"));
    const payload = JSON.stringify({
      demoOnly: true, app: "MEDGUARD 360", name: p.fullName, bloodGroup: p.bloodGroup,
      allergies: p.allergies.map((a) => a.substance),
      conditions: p.emergencyPrivacy.showConditions ? p.conditions.map((c) => c.name) : "hidden",
      medicines: p.emergencyPrivacy.showMedicines ? activeMeds.map((m) => `${m.brandName} (${m.genericName})`) : "hidden",
      emergencyContact: p.emergencyPrivacy.showContacts ? (p.emergencyContacts[0] && p.emergencyContacts[0].phone) : "hidden",
    });

    S.generateEmergencyQrDataUrl(payload).then((url) => {
      const box = document.getElementById("em-qr-box");
      if (!box) return;
      box.innerHTML = url ? `<img src="${url}" alt="Emergency Profile Demo QR Code" />` : `<span class="text-xs text-muted">QRCode.js unavailable offline.</span>`;
    });

    document.querySelectorAll("[data-em-priv]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.emPriv;
        const curr = State.getActivePatient();
        State.updatePatientPrivacy(curr.id, { ...curr.emergencyPrivacy, [key]: !curr.emergencyPrivacy[key] });
      });
    });

    const pdfBtn = document.getElementById("em-pdf-btn");
    if (pdfBtn) pdfBtn.addEventListener("click", async () => {
      const ok = await S.exportEmergencyCardPdf({ patient: State.getActivePatient(), medications: State.getData().medications });
      if (ok) Notify.success("Downloaded Emergency Health Card PDF.");
    });
  }

  global.MedGuardPages = global.MedGuardPages || {};
  global.MedGuardPages["/emergency-profile"] = { render, bind, useShell: true };
})(window);
