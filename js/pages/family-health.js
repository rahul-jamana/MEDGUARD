/**
 * MEDGUARD 360 — Module 12: Family Healthcare (#/family-health)
 */
(function (global) {
  "use strict";

  const { escapeHtml, formatShortDate, getTodayIso } = global.MedGuardUtils;
  const UI = global.MedGuardUI;
  const State = global.MedGuardState;

  function render() {
    const d = State.getData();
    const active = State.getActivePatient();
    const allAlerts = State.getAllPatientAlerts();

    return `
      <div class="stack-lg">
        ${UI.sectionHeader({
          title: "Family Healthcare",
          description: "Manage separate medical histories, medications, appointments, emergency contacts, and simulated role-based caregiver consent across the family.",
          actionsHtml: `<button type="button" class="btn btn-primary btn-sm" id="fam-add-btn">${UI.icon("user-plus")} Add Family Member</button>`,
        })}

        <div class="grid md-cols-2 lg-cols-3 grid-gap-lg">
          ${d.patients.map((p) => {
            const isCurr = p.id === active.id;
            const meds = d.medications.filter((m) => m.patientId === p.id && (m.status === "active" || m.status === "pending_review")).length;
            const labs = d.diagnostics.filter((l) => l.patientId === p.id).length;
            const alerts = (allAlerts[p.id] || []).filter((a) => a.reviewStatus !== "reviewed" && a.reviewStatus !== "dismissed").length;
            return `
              <div class="card stack-md" style="display:flex;flex-direction:column;justify-content:space-between;${isCurr ? "border-color:#1463D9;box-shadow:0 0 0 2px rgba(20,99,217,0.16);" : ""}">
                <div class="stack-sm">
                  <div class="flex-between" style="align-items:flex-start;">
                    <div class="flex-row min-w-0">
                      <span class="avatar avatar-lg" style="background:${p.accentColor};">${escapeHtml(p.avatarInitials)}</span>
                      <div class="min-w-0"><div class="text-sm fw-700 truncate">${escapeHtml(p.fullName)}</div><div class="text-xs text-muted">${escapeHtml(p.relationshipLabel)} • ${p.age}Y • ${escapeHtml(p.gender)}</div></div>
                    </div>
                    ${UI.badge(escapeHtml(p.bloodGroup), "danger")}
                  </div>
                  <div class="grid cols-3 grid-gap-sm" style="text-align:center;">
                    <div class="sub-box" style="padding:8px;"><strong class="tabular-nums">${meds}</strong><div class="text-xs text-muted" style="font-size:0.65rem;">Meds</div></div>
                    <div class="sub-box" style="padding:8px;"><strong class="tabular-nums">${labs}</strong><div class="text-xs text-muted" style="font-size:0.65rem;">Labs</div></div>
                    <div class="sub-box" style="padding:8px;"><strong class="tabular-nums" style="color:${alerts ? "#DC4655" : "#16A36A"};">${alerts}</strong><div class="text-xs text-muted" style="font-size:0.65rem;">Alerts</div></div>
                  </div>
                  <div class="text-xs text-sec"><strong style="color:#14243A;">Allergies:</strong> ${p.allergies.length ? escapeHtml(p.allergies.map((a) => a.substance).join(", ")) : "None recorded"}</div>
                </div>
                <div class="flex-between divider-top">
                  ${isCurr ? UI.badge("Active Profile", "blue") : `<button type="button" class="btn btn-outline btn-sm" data-fam-switch="${p.id}">Switch Profile</button>`}
                  <a href="#/health-passport" class="link-action" data-fam-passport="${p.id}">Open Passport</a>
                </div>
              </div>
            `;
          }).join("")}
        </div>

        <div class="grid lg-cols-12 grid-gap-lg">
          <div class="card lg-span-7 stack-md">
            <div class="flex-between flex-wrap">
              <h2 class="card-title flex-row">${UI.icon("shield")} Caregiver Access &amp; Consent — ${escapeHtml(active.fullName)}</h2>
              ${UI.badge("Simulated RBAC", "neutral")}
            </div>
            <div class="stack-sm">
              ${active.caregiverAccess.map((c) => `
                <div class="sub-box flex-between flex-wrap" style="gap:10px;">
                  <div>
                    <div class="flex-row flex-wrap" style="gap:6px;"><strong class="text-sm">${escapeHtml(c.memberName)}</strong>${UI.badge(c.role, "blue")}${UI.badge(c.consentStatus, c.consentStatus === "granted" ? "success" : c.consentStatus === "limited" ? "warning" : "neutral")}</div>
                    <div class="text-xs text-muted" style="margin-top:3px;">${escapeHtml(c.relationship)} • Meds: ${c.canViewMedications ? "Yes" : "No"} • Labs: ${c.canViewReports ? "Yes" : "No"}</div>
                  </div>
                  <select class="select" style="width:130px;height:34px;font-size:0.76rem;" data-consent-member="${escapeHtml(c.memberName)}">
                    <option value="granted"${c.consentStatus === "granted" ? " selected" : ""}>Granted</option>
                    <option value="limited"${c.consentStatus === "limited" ? " selected" : ""}>Limited</option>
                    <option value="pending"${c.consentStatus === "pending" ? " selected" : ""}>Pending</option>
                  </select>
                </div>
              `).join("")}
            </div>
          </div>

          <div class="card lg-span-5 stack-sm">
            <h2 class="card-title flex-row">${UI.icon("calendar")} Family Appointment Calendar</h2>
            ${d.appointments.map((apt) => {
              const pt = d.patients.find((x) => x.id === apt.patientId);
              return `<div class="sub-box text-xs"><div class="flex-between" style="margin-bottom:3px;"><strong>${escapeHtml(pt ? pt.fullName : "")}</strong>${UI.badge(formatShortDate(apt.date), "teal")}</div><div class="fw-600">${escapeHtml(apt.doctorName)} (${escapeHtml(apt.specialty)}) • ${escapeHtml(apt.time)}</div><div class="text-muted">${escapeHtml(apt.purpose)}</div></div>`;
            }).join("")}
          </div>
        </div>
      </div>
    `;
  }

  function openAddMemberModal() {
    UI.openModal({
      title: "Add Family Member Profile",
      bodyHtml: `
        <form id="fam-form" class="stack-sm">
          <div class="grid sm-cols-2 grid-gap-sm">
            <div><label class="label">Full Name *</label><input class="input" id="fm-name" required placeholder="e.g., Meera Sharma" /></div>
            <div><label class="label">Relationship</label><select class="select" id="fm-rel"><option>Spouse</option><option>Father</option><option>Mother</option><option>Child</option><option>Sibling</option><option>Self</option></select></div>
            <div><label class="label">Age *</label><input class="input" type="number" id="fm-age" required min="0" max="120" value="32" /></div>
            <div><label class="label">Gender</label><select class="select" id="fm-gen"><option>Female</option><option>Male</option><option>Other</option></select></div>
            <div><label class="label">Blood Group</label><select class="select" id="fm-bg">${["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => `<option${bg === "B+" ? " selected" : ""}>${bg}</option>`).join("")}</select></div>
            <div><label class="label">Phone *</label><input class="input" id="fm-phone" required value="+91 98450 22334" /></div>
            <div><label class="label">City *</label><input class="input" id="fm-city" required value="Bengaluru" /></div>
            <div><label class="label">Allergies (comma separated)</label><input class="input" id="fm-alg" placeholder="e.g., Penicillin, Sulfa" /></div>
            <div><label class="label">Emergency Contact *</label><input class="input" id="fm-ec-name" required value="Aarav Sharma" /></div>
            <div><label class="label">Emergency Phone *</label><input class="input" id="fm-ec-phone" required value="+91 98450 11234" /></div>
          </div>
          <div class="modal-footer"><button type="button" class="btn btn-outline" id="fm-cancel">Cancel</button><button type="submit" class="btn btn-primary">${UI.icon("users")} Create Profile</button></div>
        </form>
      `,
      onMount(body) {
        body.querySelector("#fm-cancel").addEventListener("click", UI.closeModal);
        body.querySelector("#fam-form").addEventListener("submit", (e) => {
          e.preventDefault();
          const age = Number(body.querySelector("#fm-age").value || 30);
          const algRaw = body.querySelector("#fm-alg").value;
          const allergies = algRaw.split(",").map((s) => s.trim()).filter(Boolean).map((sub, i) => ({
            id: `alg-new-${Date.now()}-${i}`, substance: sub, category: "drug", classKeywords: [sub.toLowerCase()], reaction: "Recorded on creation (demo)", severity: "moderate", recordedDate: getTodayIso(),
          }));
          const created = State.addFamilyMember({
            fullName: body.querySelector("#fm-name").value.trim(),
            relationshipLabel: body.querySelector("#fm-rel").value,
            age,
            dateOfBirth: `${new Date().getFullYear() - age}-01-01`,
            gender: body.querySelector("#fm-gen").value,
            bloodGroup: body.querySelector("#fm-bg").value,
            phone: body.querySelector("#fm-phone").value.trim(),
            email: "member@example.in",
            city: body.querySelector("#fm-city").value.trim(),
            state: "Karnataka",
            allergies,
            emergencyContacts: [{ id: `ec-${Date.now()}`, name: body.querySelector("#fm-ec-name").value.trim(), relationship: "Family", phone: body.querySelector("#fm-ec-phone").value.trim(), isPrimary: true }],
          });
          State.switchPatient(created.id, true);
          UI.closeModal();
        });
      },
    });
  }

  function bind() {
    const add = document.getElementById("fam-add-btn");
    if (add) add.addEventListener("click", openAddMemberModal);
    document.querySelectorAll("[data-fam-switch]").forEach((b) => b.addEventListener("click", () => State.switchPatient(b.dataset.famSwitch)));
    document.querySelectorAll("[data-fam-passport]").forEach((a) => a.addEventListener("click", () => State.switchPatient(a.dataset.famPassport, true)));
    document.querySelectorAll("[data-consent-member]").forEach((sel) => sel.addEventListener("change", () => State.updateCaregiverConsent(State.getActivePatient().id, sel.dataset.consentMember, sel.value)));
  }

  global.MedGuardPages = global.MedGuardPages || {};
  global.MedGuardPages["/family-health"] = { render, bind, useShell: true };
})(window);
