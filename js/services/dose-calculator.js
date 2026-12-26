/**
 * MEDGUARD 360 — Cumulative Daily Active-Ingredient Dose, Refill & Readiness Calculator
 * Pure deterministic helper for decision-support visibility (NOT clinical prescribing).
 */
(function (global) {
  "use strict";

  const { getTodayIso, normalizeText, parseIsoDate } = global.MedGuardUtils;

  // Illustrative adult single-ingredient reference limits for demo awareness only
  const DEMO_DAILY_REF_MG = {
    paracetamol: { maxMg: 4000, note: "Illustrative standard adult reference ceiling (verify hepatic/weight/clinical limits with doctor)" },
    ibuprofen: { maxMg: 1200, note: "Illustrative OTC daily reference ceiling (verify GI/renal history with pharmacist)" },
  };

  function calculateCumulativeIngredientLoad(patientId, medications) {
    const activeMeds = medications.filter(
      (m) => m.patientId === patientId && (m.status === "active" || m.status === "pending_review")
    );

    const byKey = new Map();
    for (const med of activeMeds) {
      const dosesPerDay = Math.max(1, (med.timesOfDay || []).length);
      for (const ing of med.activeIngredients || []) {
        const key = normalizeText(ing.name);
        if (!key || key === "unverified ingredient" || key === "unknown") continue;
        const unitMg = typeof ing.strengthMg === "number" && ing.strengthMg > 0 ? ing.strengthMg : 0;
        const dailyMg = unitMg * dosesPerDay;

        if (!byKey.has(key)) {
          byKey.set(key, {
            key,
            ingredientName: ing.name,
            unit: ing.unit || "mg",
            totalDailyMg: 0,
            contributors: [],
            referenceMaxMg: DEMO_DAILY_REF_MG[key] ? DEMO_DAILY_REF_MG[key].maxMg : null,
            referenceNote: DEMO_DAILY_REF_MG[key] ? DEMO_DAILY_REF_MG[key].note : null,
          });
        }
        const entry = byKey.get(key);
        entry.totalDailyMg += dailyMg;
        entry.contributors.push({
          medicationId: med.id,
          brandName: med.brandName,
          doctorName: med.prescribingDoctorName,
          unitStrengthMg: unitMg,
          dosesPerDay,
          dailyMg,
          status: med.status,
        });
      }
    }

    return Array.from(byKey.values())
      .map((item) => {
        const pctOfRef = item.referenceMaxMg
          ? Math.round((item.totalDailyMg / item.referenceMaxMg) * 100)
          : null;
        return {
          ...item,
          isMultiBrand: item.contributors.length > 1,
          pctOfRef,
        };
      })
      .sort((a, b) => {
        if (a.isMultiBrand !== b.isMultiBrand) return a.isMultiBrand ? -1 : 1;
        return b.totalDailyMg - a.totalDailyMg;
      });
  }

  function calculateRefillCountdowns(patientId, medications, catalogue, pharmacies) {
    const today = parseIsoDate(getTodayIso());
    const activeMeds = medications.filter(
      (m) => m.patientId === patientId && (m.status === "active" || m.status === "pending_review")
    );

    return activeMeds
      .map((med) => {
        let daysRemaining = null;
        if (med.endDate && today) {
          const end = parseIsoDate(med.endDate);
          if (end) {
            daysRemaining = Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
          }
        }
        const cat = catalogue.find((c) => c.id === med.catalogueId);
        let genericSavingsUnitInr = 0;
        let lowestGenericBrand = null;
        if (cat) {
          const peers = catalogue
            .filter((c) => c.equivalenceGroupId === cat.equivalenceGroupId)
            .sort((a, b) => a.pricePerUnitInr - b.pricePerUnitInr);
          if (peers.length > 1 && peers[0].pricePerUnitInr < cat.pricePerUnitInr) {
            genericSavingsUnitInr = Number((cat.pricePerUnitInr - peers[0].pricePerUnitInr).toFixed(2));
            lowestGenericBrand = peers[0].brandName;
          }
        }
        const inStockPharmacies = pharmacies.filter((ph) =>
          ph.inventory.some((inv) => inv.catalogueId === med.catalogueId && inv.stockQty > 0)
        ).length;

        return {
          medicationId: med.id,
          brandName: med.brandName,
          genericName: med.genericName,
          strengthLabel: med.strengthLabel,
          endDate: med.endDate || null,
          daysRemaining,
          refillUrgent: daysRemaining !== null && daysRemaining <= 3,
          genericSavingsUnitInr,
          lowestGenericBrand,
          inStockPharmacies,
        };
      })
      .sort((a, b) => {
        if (a.daysRemaining === null && b.daysRemaining === null) return 0;
        if (a.daysRemaining === null) return 1;
        if (b.daysRemaining === null) return -1;
        return a.daysRemaining - b.daysRemaining;
      });
  }

  function calculateHealthReadiness(patient, alerts, readings) {
    const hMeters = (patient.heightCm || 170) / 100;
    const bmi = Number(((patient.weightKg || 65) / (hMeters * hMeters)).toFixed(1));
    const bmiCategory = bmi < 18.5 ? "Underweight (ref)" : bmi < 25 ? "Normal range (ref)" : bmi < 30 ? "Overweight (ref)" : "Elevated BMI (ref)";

    const unresolved = alerts.filter((a) => a.reviewStatus !== "reviewed" && a.reviewStatus !== "dismissed").length;
    const slice = readings.filter((r) => r.patientId === patient.id).slice(-14);
    const adherence = slice.length
      ? Math.round(slice.reduce((s, r) => s + r.adherencePct, 0) / slice.length)
      : 100;

    return {
      bmi,
      bmiCategory,
      unresolvedAlerts: unresolved,
      adherence14d: adherence,
      hasEmergencyContacts: (patient.emergencyContacts || []).length > 0,
    };
  }

  global.MedGuardServices = global.MedGuardServices || {};
  global.MedGuardServices.calculateCumulativeIngredientLoad = calculateCumulativeIngredientLoad;
  global.MedGuardServices.calculateRefillCountdowns = calculateRefillCountdowns;
  global.MedGuardServices.calculateHealthReadiness = calculateHealthReadiness;
})(window);
