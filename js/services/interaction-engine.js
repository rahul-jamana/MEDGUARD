/**
 * MEDGUARD 360 — Combined Safety & Interaction Engine
 */
(function (global) {
  "use strict";

  const { normalizeText, SEVERITY_META } = global.MedGuardUtils;
  const { detectDuplicateIngredients } = global.MedGuardServices;

  function evaluatePatientSafety({ patient, medications, rules, reviews }) {
    const activeMeds = medications.filter(
      (m) => m.patientId === patient.id && (m.status === "active" || m.status === "pending_review")
    );

    const alerts = [];

    // 1. Duplicate Active Ingredients
    alerts.push(...detectDuplicateIngredients(patient.id, activeMeds));

    // 2. Sample Drug-Drug Interaction Rules
    for (const rule of rules) {
      const ingA = normalizeText(rule.ingredientA);
      const ingB = normalizeText(rule.ingredientB);
      const medsA = activeMeds.filter((m) => (m.activeIngredients || []).some((i) => normalizeText(i.name).includes(ingA)));
      const medsB = activeMeds.filter((m) => (m.activeIngredients || []).some((i) => normalizeText(i.name).includes(ingB)));
      if (!medsA.length || !medsB.length) continue;

      const pairA = medsA[0];
      const pairB = medsB.find((m) => m.id !== pairA.id);
      if (!pairB) continue;

      alerts.push({
        id: `int-${patient.id}-${rule.id}`,
        patientId: patient.id,
        type: "drug_interaction",
        severity: rule.severity,
        title: rule.title,
        summary: `${pairA.brandName} + ${pairB.brandName} — ${rule.category}`,
        detail: rule.potentialConcern,
        whyReviewNeeded: rule.whyReviewNeeded,
        recommendation: rule.reviewRecommendation,
        involvedMedicationIds: [pairA.id, pairB.id],
        involvedBrandNames: [pairA.brandName, pairB.brandName],
        sourcePrescriptions: Array.from(new Set([pairA.prescriptionId, pairB.prescriptionId].filter(Boolean))),
        sourceDoctors: Array.from(new Set([pairA.prescribingDoctorName, pairB.prescribingDoctorName])),
        ruleId: rule.id,
        sourceLabel: rule.referenceLabel,
        detectedAt: new Date().toISOString(),
        reviewStatus: "pending",
      });
    }

    // 3. Allergy Cross-Check
    const drugAllergies = (patient.allergies || []).filter((a) => a.category === "drug");
    for (const med of activeMeds) {
      for (const allergy of drugAllergies) {
        const matched = (med.activeIngredients || []).find((ing) => {
          const ingName = normalizeText(ing.name);
          const classTag = normalizeText(ing.classTag);
          return (allergy.classKeywords || []).some((kw) => {
            const nkw = normalizeText(kw);
            return nkw.length >= 3 && (ingName.includes(nkw) || classTag.includes(nkw));
          });
        });
        if (!matched) continue;

        alerts.push({
          id: `alg-${patient.id}-${med.id}-${allergy.id}`,
          patientId: patient.id,
          type: "allergy_warning",
          severity: allergy.severity === "severe" ? "critical" : allergy.severity === "moderate" ? "high" : "moderate",
          title: `Allergy Cross-Check Warning: ${med.brandName}`,
          summary: `Active ingredient ${matched.name} matches recorded allergy "${allergy.substance}".`,
          detail: `Patient has a documented ${allergy.severity} allergy to ${allergy.substance} (prior reaction: ${allergy.reaction}). ${med.brandName} lists ${matched.name} (${matched.classTag}).`,
          whyReviewNeeded: "Potential allergy overlap must be confirmed immediately with the pharmacist and prescribing clinician before dispensing or dosing.",
          recommendation: "Hold dispensing / confirm allergy history and request clinician clarification.",
          involvedMedicationIds: [med.id],
          involvedBrandNames: [med.brandName],
          allergyMatched: allergy.substance,
          sourcePrescriptions: med.prescriptionId ? [med.prescriptionId] : [],
          sourceDoctors: [med.prescribingDoctorName],
          sourceLabel: "Patient allergy profile cross-check (demo rule)",
          detectedAt: new Date().toISOString(),
          reviewStatus: "pending",
        });
      }
    }

    // 4. Incomplete Data Warnings
    for (const med of activeMeds) {
      const missing = [...(med.missingFields || [])];
      if (!med.activeIngredients || med.activeIngredients.length === 0 || med.activeIngredients.some((i) => normalizeText(i.name).includes("unverified"))) {
        if (!missing.includes("activeIngredient")) missing.push("activeIngredient");
      }
      if (!med.strengthLabel || med.strengthLabel.toLowerCase().includes("not specified")) {
        if (!missing.includes("strength")) missing.push("strength");
      }
      if (!missing.length) continue;

      alerts.push({
        id: `inc-${patient.id}-${med.id}`,
        patientId: patient.id,
        type: "incomplete_data",
        severity: "info",
        title: `Missing Medicine Details: ${med.brandName}`,
        summary: `Missing ${missing.join(", ")} — automated safety checks may be incomplete.`,
        detail: `Because complete ingredient/strength information is missing for ${med.brandName}, duplicate and interaction detection cannot evaluate this entry reliably.`,
        whyReviewNeeded: "Incomplete prescriptions must never be assumed safe. Verify the original slip or confirm with a pharmacist.",
        recommendation: "Request a clearer prescription image or fill in the verified details manually.",
        involvedMedicationIds: [med.id],
        involvedBrandNames: [med.brandName],
        sourcePrescriptions: med.prescriptionId ? [med.prescriptionId] : [],
        sourceDoctors: [med.prescribingDoctorName],
        sourceLabel: "Completeness validator",
        detectedAt: new Date().toISOString(),
        reviewStatus: "pending",
      });
    }

    const reviewMap = new Map();
    for (const r of reviews || []) {
      if (r.patientId === patient.id) reviewMap.set(r.alertId, r);
    }

    return alerts
      .map((a) => {
        const rev = reviewMap.get(a.id);
        return rev ? { ...a, reviewStatus: rev.status, reviewId: rev.id } : a;
      })
      .sort((a, b) => {
        const ar = a.reviewStatus === "reviewed" || a.reviewStatus === "dismissed";
        const br = b.reviewStatus === "reviewed" || b.reviewStatus === "dismissed";
        if (ar !== br) return ar ? 1 : -1;
        return SEVERITY_META[b.severity].rank - SEVERITY_META[a.severity].rank;
      });
  }

  function checkAdHocCombination({ selectedMeds, patient, rules }) {
    const tempMeds = selectedMeds.map((m) => ({ ...m, patientId: patient.id, status: "active" }));
    return evaluatePatientSafety({ patient, medications: tempMeds, rules, reviews: [] });
  }

  global.MedGuardServices = global.MedGuardServices || {};
  global.MedGuardServices.evaluatePatientSafety = evaluatePatientSafety;
  global.MedGuardServices.checkAdHocCombination = checkAdHocCombination;
})(window);
