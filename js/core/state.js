/**
 * MEDGUARD 360 — Centralized In-Memory Application State (ZERO localStorage / sessionStorage)
 * Exposed globally as window.MedGuardState
 */
(function (global) {
  "use strict";

  const { deepClone, getTodayIso, SLOT_META, uid } = global.MedGuardUtils;
  const D = global.MedGuardData;
  const S = global.MedGuardServices;
  const Events = global.MedGuardEvents;
  const Notify = global.MedGuardNotify;

  function createInitialState() {
    return {
      activePatientId: "pat-aarav",
      activeScenarioId: "default_ecosystem",
      patients: deepClone(D.SEED_PATIENTS),
      doctors: deepClone(D.SEED_DOCTORS),
      catalogue: deepClone(D.SEED_MEDICINES),
      pharmacies: D.buildSeedPharmacies(),
      prescriptions: D.buildSeedPrescriptions(),
      medications: D.buildSeedMedications(),
      interactionRules: deepClone(D.SEED_INTERACTION_RULES),
      pharmacistReviews: D.buildSeedPharmacistReviews(),
      doseLogs: D.buildSeedDoseLogs(),
      diagnostics: D.buildSeedDiagnostics(),
      healthReadings: D.buildSeedHealthReadings(),
      dischargeRecords: D.buildSeedDischargeRecords(),
      consultations: D.buildSeedConsultations(),
      appointments: D.buildSeedAppointments(),
      uploadedDocuments: [],
      activityLog: D.buildSeedActivityLog(),
      settings: {
        notifications: {
          doseReminders: true,
          safetyAlerts: true,
          pharmacistUpdates: true,
          labReminders: true,
          soundEnabled: false,
          reminderLeadMinutes: 15,
        },
        privacy: {
          shareWithFamilyDefault: true,
          allowEmergencyQrPreview: true,
          anonymizeAnalyticsExport: false,
        },
        accessibility: {
          highContrastBadges: false,
          largerText: false,
          reducedMotion: false,
        },
        language: "en-IN",
        activePharmacyId: "ph-apollo-indira",
        profileDisplayName: "Aarav Sharma",
        profileEmail: "aarav.sharma@example.in",
        roleMode: "patient",
      },
      ui: {
        sidebarCollapsed: false,
        scannerDraft: null,
        guardianTab: "alerts",
        guardianScopeAll: false,
        scheduleView: "daily",
        passportTab: "timeline",
        pharmacyMode: "patient",
        selectedPharmacyId: "ph-apollo-indira",
        genericSearch: "Paracetamol",
        interactionSelectedIds: ["med-crocin-500", "med-dolo-650"],
        interactionSearch: "",
        diagnosticsScopeAll: true,
        diagnosticsCategory: "ALL",
        diagnosticsSearch: "",
        chronicRangeDays: 30,
        analyticsRangeDays: 30,
        analyticsTab: "overview",
      },
      demoSessionSeededAt: new Date().toISOString(),
    };
  }

  let data = createInitialState();

  function applyAccessibility() {
    if (typeof document === "undefined") return;
    const html = document.documentElement;
    html.classList.toggle("a11y-large-text", Boolean(data.settings.accessibility.largerText));
    html.classList.toggle("a11y-high-contrast", Boolean(data.settings.accessibility.highContrastBadges));
    html.classList.toggle("a11y-reduced-motion", Boolean(data.settings.accessibility.reducedMotion));
  }

  function pushActivity(item) {
    data.activityLog.unshift({
      ...item,
      id: uid("act"),
      timestamp: new Date().toISOString(),
    });
    if (data.activityLog.length > 60) data.activityLog.length = 60;
  }

  function emitChange(reason) {
    applyAccessibility();
    Events.emit("state:changed", { reason: reason || "update", state: data });
  }

  const MedGuardState = {
    getData() { return data; },

    getActivePatient() {
      return data.patients.find((p) => p.id === data.activePatientId) || data.patients[0];
    },

    getAllPatientAlerts() {
      return S.getAllPatientSafetyAlerts(data);
    },

    getActivePatientAlerts() {
      const patient = this.getActivePatient();
      return S.evaluatePatientSafety({
        patient,
        medications: data.medications,
        rules: data.interactionRules,
        reviews: data.pharmacistReviews,
      });
    },

    getDashboardMetrics() {
      return S.computeDashboardMetrics(data);
    },

    switchPatient(patientId, silent) {
      const target = data.patients.find((p) => p.id === patientId);
      if (!target) return;
      data.activePatientId = target.id;
      if (!silent) {
        pushActivity({
          patientId: target.id,
          type: "profile_switched",
          title: `Switched Profile to ${target.fullName}`,
          description: `Unified view now scoped to ${target.relationshipLabel} (${target.bloodGroup}).`,
          actor: "Demo Presenter",
          relatedModule: "/family-health",
        });
        Notify.success(`Active profile: ${target.fullName} (${target.relationshipLabel})`);
      }
      emitChange("switchPatient");
    },

    applyDemoScenario(scenarioId) {
      const def = D.DEMO_SCENARIOS.find((s) => s.id === scenarioId);
      if (!def) return null;
      const prevSettings = deepClone(data.settings);
      data = createInitialState();
      data.settings = prevSettings;
      data.activePatientId = def.patientId;
      data.activeScenarioId = scenarioId;
      if (scenarioId === "pending_review") {
        data.settings.roleMode = "pharmacist";
        data.ui.guardianTab = "reviews";
      }
      pushActivity({
        patientId: def.patientId,
        type: "profile_switched",
        title: `Demo Scenario: ${def.shortLabel}`,
        description: def.expectedOutcome,
        actor: "Scenario Selector",
        relatedModule: def.recommendedRoute,
      });
      Notify.info(`Loaded scenario: ${def.label}`, def.expectedOutcome);
      emitChange("scenario");
      return def;
    },

    resetDemoData() {
      data = createInitialState();
      Notify.success("Demo data reset to initial seeded state.");
      emitChange("reset");
    },

    addScannedPrescription(input) {
      const patient = this.getActivePatient();
      const prescriptionId = uid("rx");
      const today = getTodayIso();

      const alertsBefore = this.getActivePatientAlerts();
      const beforeIds = new Set(alertsBefore.map((a) => a.id));

      const newMeds = (input.items || []).map((item) => {
        const missingFields = [];
        if (!item.activeIngredients || !item.activeIngredients.length) missingFields.push("activeIngredient");
        if (!String(item.strengthLabel || "").trim()) missingFields.push("strength");
        if (!item.timesOfDay || !item.timesOfDay.length) missingFields.push("timesOfDay");

        let endDate;
        if (item.durationDays) {
          const d = new Date();
          d.setDate(d.getDate() + Number(item.durationDays));
          endDate = d.toISOString().slice(0, 10);
        }

        const cat = data.catalogue.find((c) => c.id === item.catalogueId);
        const costPerCourseInr = cat && item.durationDays
          ? Math.round(cat.pricePerUnitInr * Math.max(1, (item.timesOfDay || []).length) * Number(item.durationDays))
          : (cat ? cat.samplePriceInr : undefined);

        const scheduledTimes = {};
        (item.timesOfDay || []).forEach((s) => { scheduledTimes[s] = SLOT_META[s].defaultTime; });

        return {
          id: uid("m"),
          patientId: data.activePatientId,
          catalogueId: item.catalogueId,
          prescriptionId,
          doctorId: input.doctorId,
          prescribingDoctorName: input.doctorName,
          brandName: item.brandName || "Unverified Medicine",
          genericName: item.genericName || "Manual verification required",
          activeIngredients: item.activeIngredients || [],
          strengthLabel: item.strengthLabel || "Not specified",
          dosageForm: item.dosageForm || "Tablet",
          frequencyLabel: item.frequencyLabel || "As prescribed",
          timesOfDay: item.timesOfDay || [],
          scheduledTimes,
          durationDays: item.durationDays,
          startDate: input.prescriptionDate || today,
          endDate,
          status: item.needsManualVerification ? "pending_review" : "active",
          instructions: item.instructions,
          source: "scanner",
          costPerCourseInr,
          missingFields,
          reminderEnabled: (item.timesOfDay || []).length > 0,
        };
      });

      const newRx = {
        id: prescriptionId,
        patientId: data.activePatientId,
        doctorId: input.doctorId || "doc-external",
        doctorNameSnapshot: input.doctorName,
        hospitalSnapshot: input.hospital,
        prescriptionDate: input.prescriptionDate || today,
        diagnosisNote: input.diagnosisNote || "Uploaded prescription",
        source: "uploaded_scan",
        imageUrl: input.imageUrl,
        fileName: input.fileName,
        ocrRawText: input.ocrRawText,
        ocrMode: input.ocrMode,
        status: "under_review",
        extractedMedicines: deepClone(input.items),
      };

      data.prescriptions.unshift(newRx);
      data.medications = [...newMeds, ...data.medications];

      const alertsAfter = this.getActivePatientAlerts();
      const newlyTriggered = alertsAfter.filter((a) => !beforeIds.has(a.id));
      const duplicateIngredients = alertsAfter
        .filter((a) => a.type === "duplicate_ingredient" && a.sharedIngredient)
        .map((a) => a.sharedIngredient);
      const totalActiveAlertsCount = alertsAfter.filter(
        (a) => a.reviewStatus !== "reviewed" && a.reviewStatus !== "dismissed"
      ).length;

      const activePharmacy = data.pharmacies.find((ph) => ph.id === data.settings.activePharmacyId);
      for (const a of newlyTriggered) {
        if (!data.pharmacistReviews.some((r) => r.alertId === a.id && r.patientId === data.activePatientId)) {
          data.pharmacistReviews.unshift({
            id: uid("rev"),
            alertId: a.id,
            patientId: data.activePatientId,
            pharmacyId: data.settings.activePharmacyId,
            pharmacistName: activePharmacy ? activePharmacy.leadPharmacist : "R. Deshmukh, B.Pharm",
            alertType: a.type,
            severity: a.severity,
            title: a.title,
            summary: a.summary,
            involvedMedicines: [...a.involvedBrandNames],
            status: "pending",
            priority: a.severity === "critical" || a.severity === "high" ? "urgent" : "standard",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            actionHistory: [{
              id: uid("rh"),
              timestamp: new Date().toISOString(),
              actor: "MedGuard Safety Engine (Demo)",
              action: "Auto-queued from Prescription Scanner",
              note: a.summary,
            }],
          });
        }
      }

      pushActivity({
        patientId: data.activePatientId,
        type: "prescription_added",
        title: `Prescription Added — ${input.doctorName}`,
        description: `Added ${newMeds.length} medicine(s) (${newMeds.map((m) => m.brandName).join(", ")}). ${newlyTriggered.length > 0 ? `${newlyTriggered.length} new safety flag(s) detected.` : `${totalActiveAlertsCount} active alert(s) on profile.`}`,
        actor: patient.fullName,
        relatedModule: totalActiveAlertsCount > 0 ? "/medicine-guardian" : "/health-passport",
      });

      if (newlyTriggered.length > 0) {
        Notify.warning(`Added ${newMeds.length} medicine(s) — ${newlyTriggered.length} new safety alert(s) flagged!`, "Open Medicine Guardian to inspect and review.");
      } else if (totalActiveAlertsCount > 0) {
        Notify.warning(`Added ${newMeds.length} medicine(s) — ${totalActiveAlertsCount} active safety flag(s)`, duplicateIngredients.length ? `Duplicate active ingredient active: ${duplicateIngredients.join(", ")}.` : "Open Medicine Guardian to review.");
      } else {
        Notify.success(`Added ${newMeds.length} medicine(s) to ${patient.fullName}'s profile.`);
      }

      emitChange("addScannedPrescription");
      return {
        prescriptionId,
        addedMedicationCount: newMeds.length,
        newAlertsCount: newlyTriggered.length,
        totalActiveAlertsCount,
        duplicateIngredients,
      };
    },

    addMedicationManually(med) {
      const patient = this.getActivePatient();
      const newMed = {
        ...med,
        id: uid("m"),
        patientId: data.activePatientId,
        missingFields: String(med.strengthLabel || "").trim() ? [] : ["strength"],
      };
      data.medications.unshift(newMed);
      pushActivity({
        patientId: data.activePatientId,
        type: "medicine_added",
        title: `Medicine Added: ${newMed.brandName}`,
        description: `${newMed.genericName} ${newMed.strengthLabel} added manually.`,
        actor: patient.fullName,
        relatedModule: "/medicine-guardian",
      });
      Notify.success(`${newMed.brandName} added to ${patient.fullName}'s profile.`);
      emitChange("addMedication");
    },

    updateMedication(id, patch) {
      data.medications = data.medications.map((m) => (m.id === id ? { ...m, ...patch } : m));
      Notify.success("Medication updated.");
      emitChange("updateMedication");
    },

    removeMedication(id) {
      data.medications = data.medications.filter((m) => m.id !== id);
      Notify.success("Medication removed from demo profile.");
      emitChange("removeMedication");
    },

    sendAlertForReview(alert) {
      const existing = data.pharmacistReviews.find((r) => r.alertId === alert.id && r.patientId === alert.patientId);
      if (existing) {
        Notify.info("Already in the Pharmacist Review queue.");
        return existing;
      }
      const patient = this.getActivePatient();
      const pharmacy = data.pharmacies.find((p) => p.id === data.settings.activePharmacyId);
      const created = {
        id: uid("rev"),
        alertId: alert.id,
        patientId: alert.patientId,
        pharmacyId: pharmacy ? pharmacy.id : "ph-apollo-indira",
        pharmacistName: pharmacy ? pharmacy.leadPharmacist : "R. Deshmukh, B.Pharm",
        alertType: alert.type,
        severity: alert.severity,
        title: alert.title,
        summary: alert.summary,
        involvedMedicines: [...alert.involvedBrandNames],
        status: "pending",
        priority: alert.severity === "critical" || alert.severity === "high" ? "urgent" : "standard",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        actionHistory: [{
          id: uid("rh"),
          timestamp: new Date().toISOString(),
          actor: patient.fullName,
          action: "Sent for pharmacist review",
          note: "Submitted via Medicine Guardian workflow.",
        }],
      };
      data.pharmacistReviews.unshift(created);
      pushActivity({
        patientId: alert.patientId,
        type: "medicine_reviewed",
        title: "Sent to Pharmacist Review Queue",
        description: alert.title,
        actor: patient.fullName,
        relatedModule: "/medicine-guardian",
      });
      Notify.success("Alert sent to Pharmacist Review queue.");
      emitChange("sendAlertForReview");
      return created;
    },

    updateReviewStatus(reviewId, status, note, actor) {
      const labels = {
        pending: "Reopened as Pending",
        in_review: "Marked In Review",
        reviewed: "Marked Reviewed",
        clarification_requested: "Requested Clarification",
        dismissed: "Dismissed with Reason",
      };
      const target = data.pharmacistReviews.find((r) => r.id === reviewId);
      if (!target) return;
      const now = new Date().toISOString();
      const actorName = actor || target.pharmacistName;

      target.status = status;
      target.updatedAt = now;
      if (status === "reviewed") target.resolutionNote = note;
      if (status === "clarification_requested") target.clarificationQuestion = note;
      if (status === "dismissed") target.reason = note;
      target.actionHistory.push({ id: uid("rh"), timestamp: now, actor: actorName, action: labels[status], note });

      if (status === "reviewed") {
        data.medications = data.medications.map((m) =>
          m.patientId === target.patientId && m.status === "pending_review" && target.involvedMedicines.includes(m.brandName)
            ? { ...m, status: "active" }
            : m
        );
      }

      pushActivity({
        patientId: target.patientId,
        type: "medicine_reviewed",
        title: `Pharmacist Review: ${labels[status]}`,
        description: `${target.title} — ${note}`,
        actor: actorName,
        relatedModule: "/medicine-guardian",
      });
      Notify.success(`Review updated: ${labels[status]}`);
      emitChange("updateReviewStatus");
    },

    logDose(medicationId, date, slot, status, note) {
      const med = data.medications.find((m) => m.id === medicationId);
      const patient = this.getActivePatient();
      const idx = data.doseLogs.findIndex(
        (l) => l.patientId === data.activePatientId && l.medicationId === medicationId && l.date === date && l.slot === slot
      );
      const entry = {
        id: idx >= 0 ? data.doseLogs[idx].id : uid("dl"),
        patientId: data.activePatientId,
        medicationId,
        date,
        slot,
        scheduledTime: (med && med.scheduledTimes && med.scheduledTimes[slot]) || SLOT_META[slot].defaultTime,
        status,
        loggedAt: new Date().toISOString(),
        note,
      };
      if (idx >= 0) data.doseLogs[idx] = entry;
      else data.doseLogs.push(entry);

      if (status !== "pending") {
        pushActivity({
          patientId: data.activePatientId,
          type: "dose_logged",
          title: `${med ? med.brandName : "Medicine"} marked ${status}`,
          description: `${SLOT_META[slot].label} slot (${date})${note ? ` — ${note}` : ""}`,
          actor: patient.fullName,
          relatedModule: "/medicine-schedule",
        });
      }
      Notify.success(`Dose marked as ${status}.`);
      emitChange("logDose");
    },

    addDiagnosticReport(report) {
      const patient = this.getActivePatient();
      const item = { ...report, id: uid("lab"), patientId: data.activePatientId };
      data.diagnostics.unshift(item);
      pushActivity({
        patientId: data.activePatientId,
        type: "lab_uploaded",
        title: `Lab Record Added: ${item.testName}`,
        description: `${item.labName} (${item.status.replace(/_/g, " ")})`,
        actor: patient.fullName,
        relatedModule: "/diagnostics",
      });
      Notify.success(`Diagnostic record "${item.testName}" added.`);
      emitChange("addDiagnostic");
    },

    updateDiagnosticReviewStatus(reportId, status) {
      data.diagnostics = data.diagnostics.map((d) =>
        d.id === reportId
          ? { ...d, doctorReviewStatus: status, status: status === "reviewed" ? "doctor_reviewed" : d.status }
          : d
      );
      Notify.success("Doctor follow-up status updated (demo).");
      emitChange("updateDiagnostic");
    },

    addHealthReading(reading) {
      const today = getTodayIso();
      const todayLogs = data.doseLogs.filter((l) => l.patientId === data.activePatientId && l.date === today);
      const adherencePct = todayLogs.length
        ? Math.round((todayLogs.filter((l) => l.status === "taken").length / todayLogs.length) * 100)
        : 90;
      const idx = data.healthReadings.findIndex((r) => r.patientId === data.activePatientId && r.date === reading.date);
      if (idx >= 0) data.healthReadings[idx] = { ...data.healthReadings[idx], ...reading };
      else data.healthReadings.push({ ...reading, id: uid("hr"), patientId: data.activePatientId, adherencePct });
      Notify.success("Vital reading saved to ChronicCare timeline.");
      emitChange("addReading");
    },

    toggleRecoveryTask(dischargeId, taskId) {
      const dr = data.dischargeRecords.find((x) => x.id === dischargeId);
      if (!dr) return;
      const t = dr.tasks.find((x) => x.id === taskId);
      if (!t) return;
      t.completed = !t.completed;
      t.completedAt = t.completed ? new Date().toISOString() : undefined;
      emitChange("toggleRecoveryTask");
    },

    addCaregiverUpdate(dischargeId, message) {
      const dr = data.dischargeRecords.find((x) => x.id === dischargeId);
      if (!dr) return;
      dr.caregiverUpdates.unshift({
        id: uid("cu"),
        author: data.settings.profileDisplayName || "Aarav Sharma",
        role: "Primary Caregiver (Demo)",
        timestamp: new Date().toISOString(),
        message,
      });
      pushActivity({
        patientId: data.activePatientId,
        type: "discharge_updated",
        title: "Caregiver Recovery Note Logged",
        description: message,
        actor: data.settings.profileDisplayName || "Aarav Sharma",
        relatedModule: "/discharge-care",
      });
      Notify.success("Caregiver update posted.");
      emitChange("addCaregiverUpdate");
    },

    updateDischargeStage(dischargeId, stage) {
      const dr = data.dischargeRecords.find((x) => x.id === dischargeId);
      if (!dr) return;
      dr.stage = stage;
      Notify.success(`Recovery stage updated to ${stage.replace(/_/g, " ")}.`);
      emitChange("updateDischargeStage");
    },

    addConsultation(c) {
      const patient = this.getActivePatient();
      data.consultations.unshift({ ...c, id: uid("con"), patientId: data.activePatientId });
      pushActivity({
        patientId: data.activePatientId,
        type: "consultation",
        title: `Consultation Added — ${c.doctorName}`,
        description: c.chiefComplaint,
        actor: patient.fullName,
        relatedModule: "/health-passport",
      });
      Notify.success("Consultation added to Health Passport.");
      emitChange("addConsultation");
    },

    addDocument(doc) {
      const patient = this.getActivePatient();
      data.uploadedDocuments.unshift({ ...doc, id: uid("doc"), patientId: data.activePatientId });
      pushActivity({
        patientId: data.activePatientId,
        type: "document_uploaded",
        title: `Document Uploaded: ${doc.title}`,
        description: `${doc.category.replace(/_/g, " ")} — ${doc.fileName}`,
        actor: patient.fullName,
        relatedModule: "/health-passport",
      });
      Notify.success("Document saved in memory for this session.");
      emitChange("addDocument");
    },

    addFamilyMember(member) {
      const palette = ["#1463D9", "#0EAAA0", "#6366F1", "#16A36A", "#D97706", "#DC4655"];
      const initials = member.fullName.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("") || "FM";
      const created = {
        ...member,
        id: uid("pat"),
        avatarInitials: initials,
        accentColor: palette[data.patients.length % palette.length],
        abhaDemoId: `91-DEMO-${Math.floor(1000 + Math.random() * 8999)}-${Math.floor(1000 + Math.random() * 8999)}`,
        heightCm: 165,
        weightKg: 65,
        conditions: [],
        surgicalHistory: [],
        vaccinations: [],
        familyHistory: [],
        emergencyNotes: "Added during live MedGuard 360 demo session.",
        emergencyPrivacy: { showConditions: true, showMedicines: true, showContacts: true, showNotes: true },
        caregiverAccess: [{ memberName: "Aarav Sharma", relationship: "Account Admin", role: "admin", consentStatus: "granted", canViewMedications: true, canViewReports: true, canManageSchedule: true, canRequestReviews: true }],
        primaryDoctorId: "doc-mehta",
        chronicCareEnabled: ["weight"],
      };
      data.patients.push(created);
      pushActivity({
        patientId: created.id,
        type: "family_added",
        title: `Family Profile Created: ${created.fullName}`,
        description: `Linked as ${created.relationshipLabel} (${created.bloodGroup}).`,
        actor: "Aarav Sharma",
        relatedModule: "/family-health",
      });
      Notify.success(`Added ${created.fullName} to Family Healthcare.`);
      emitChange("addFamilyMember");
      return created;
    },

    updatePatientPrivacy(patientId, privacy) {
      data.patients = data.patients.map((p) => (p.id === patientId ? { ...p, emergencyPrivacy: privacy } : p));
      Notify.success("Emergency profile privacy updated.");
      emitChange("updatePatientPrivacy");
    },

    updateCaregiverConsent(patientId, memberName, status) {
      const p = data.patients.find((x) => x.id === patientId);
      if (!p) return;
      p.caregiverAccess = p.caregiverAccess.map((c) =>
        c.memberName === memberName
          ? { ...c, consentStatus: status, canViewMedications: status !== "pending", canViewReports: status === "granted" }
          : c
      );
      Notify.success(`Consent for ${memberName} set to ${status}.`);
      emitChange("updateCaregiverConsent");
    },

    updateSettings(patch) {
      if (patch.language) data.settings.language = patch.language;
      if (patch.activePharmacyId) data.settings.activePharmacyId = patch.activePharmacyId;
      if (patch.roleMode) data.settings.roleMode = patch.roleMode;
      if (patch.profileDisplayName) data.settings.profileDisplayName = patch.profileDisplayName;
      if (patch.profileEmail) data.settings.profileEmail = patch.profileEmail;
      if (patch.notifications) Object.assign(data.settings.notifications, patch.notifications);
      if (patch.privacy) Object.assign(data.settings.privacy, patch.privacy);
      if (patch.accessibility) Object.assign(data.settings.accessibility, patch.accessibility);
      Notify.success("Preferences updated.");
      emitChange("updateSettings");
    },

    setUi(patch, silent) {
      Object.assign(data.ui, patch);
      if (!silent) emitChange("ui");
    },
  };

  global.MedGuardState = MedGuardState;
})(window);
