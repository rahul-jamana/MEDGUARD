/**
 * MEDGUARD 360 — Deterministic Duplicate Active Ingredient Detector
 */
(function (global) {
  "use strict";

  const { normalizeText } = global.MedGuardUtils;
  const IGNORED = new Set(["unverified ingredient", "unknown", ""]);

  function detectDuplicateIngredients(patientId, medications) {
    const activeOrPending = medications.filter(
      (m) => m.patientId === patientId && (m.status === "active" || m.status === "pending_review")
    );

    const byIngredient = new Map();
    for (const med of activeOrPending) {
      for (const ing of med.activeIngredients || []) {
        const key = normalizeText(ing.name);
        if (IGNORED.has(key)) continue;
        const existing = byIngredient.get(key) || { displayName: ing.name, entries: [] };
        const strengthText = ing.strengthMg ? `${ing.strengthMg} ${ing.unit}` : med.strengthLabel || "strength unspecified";
        if (!existing.entries.some((e) => e.med.id === med.id)) {
          existing.entries.push({ med, strengthText });
        }
        byIngredient.set(key, existing);
      }
    }

    const alerts = [];
    for (const [key, group] of byIngredient.entries()) {
      if (group.entries.length < 2) continue;
      const brandNames = group.entries.map((e) => e.med.brandName);
      const uniqueDoctors = Array.from(new Set(group.entries.map((e) => e.med.prescribingDoctorName)));
      const uniqueRx = Array.from(new Set(group.entries.map((e) => e.med.prescriptionId).filter(Boolean)));
      const detailBreakdown = group.entries.map((e) => `${e.med.brandName} (${e.strengthText}, ${e.med.prescribingDoctorName})`).join(" and ");

      alerts.push({
        id: `dup-${patientId}-${key.replace(/\s+/g, "-")}`,
        patientId,
        type: "duplicate_ingredient",
        severity: key === "paracetamol" || group.entries.length >= 2 ? "high" : "moderate",
        title: `WARNING: Duplicate Active Ingredient — ${group.displayName}`,
        summary: group.entries.length === 2
          ? `Two different medicine brands contain ${group.displayName}.`
          : `${group.entries.length} different medicine brands contain ${group.displayName}.`,
        detail: `${detailBreakdown} share the active ingredient ${group.displayName}.`,
        whyReviewNeeded: "Taking multiple brands containing the same active ingredient from different prescriptions can unintentionally increase total daily intake. Different strengths, SOS directions, or clinical circumstances require professional pharmacist/physician assessment before changing anything.",
        recommendation: "Send for pharmacist review to reconcile the combined schedule across prescriptions. Do NOT stop either medicine independently without clinical advice.",
        involvedMedicationIds: group.entries.map((e) => e.med.id),
        involvedBrandNames: brandNames,
        sharedIngredient: group.displayName,
        sourcePrescriptions: uniqueRx,
        sourceDoctors: uniqueDoctors,
        sourceLabel: "Deterministic active-ingredient match (demo catalogue — verify clinically)",
        detectedAt: new Date().toISOString(),
        reviewStatus: "pending",
      });
    }
    return alerts;
  }

  global.MedGuardServices = global.MedGuardServices || {};
  global.MedGuardServices.detectDuplicateIngredients = detectDuplicateIngredients;
})(window);
