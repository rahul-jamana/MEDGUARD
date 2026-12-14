/**
 * MEDGUARD 360 — 8 Deterministic Sample Interaction Rules (NOT Clinically Validated)
 */
(function (global) {
  "use strict";

  const SIM_SOURCE = "Simulated demo rule — NOT clinically validated; verify with pharmacist/doctor";

  const SEED_INTERACTION_RULES = [
    {
      id: "int-aspirin-ibuprofen",
      ingredientA: "Aspirin",
      ingredientB: "Ibuprofen",
      category: "Pharmacodynamic / GI & Antiplatelet",
      severity: "high",
      title: "Potential Antiplatelet & GI Risk (Aspirin + Ibuprofen)",
      potentialConcern: "Concurrent NSAID use (Ibuprofen) alongside low-dose Aspirin may increase gastrointestinal irritation risk and can interfere with Aspirin's antiplatelet effect depending on timing.",
      whyReviewNeeded: "Clinical context, dosing schedule, and gastro-protection status must be reviewed by a pharmacist or physician before concurrent use.",
      reviewRecommendation: "Send for pharmacist review to check timing separation or alternative analgesia with the prescribing doctor. Do NOT stop Aspirin independently.",
      referenceLabel: SIM_SOURCE,
    },
    {
      id: "int-warfarin-aspirin",
      ingredientA: "Warfarin",
      ingredientB: "Aspirin",
      category: "Bleeding Risk",
      severity: "critical",
      title: "Elevated Bleeding Risk Flag (Warfarin + Aspirin)",
      potentialConcern: "Combining an oral anticoagulant with an antiplatelet agent may heighten bleeding risk in the absence of specialist supervision and INR monitoring.",
      whyReviewNeeded: "Only a cardiologist or haematologist can determine if dual therapy is intentionally indicated and set INR targets.",
      reviewRecommendation: "Flag for urgent pharmacist and prescriber reconciliation before dispensing.",
      referenceLabel: SIM_SOURCE,
    },
    {
      id: "int-warfarin-ibuprofen",
      ingredientA: "Warfarin",
      ingredientB: "Ibuprofen",
      category: "Bleeding & GI Risk",
      severity: "critical",
      title: "Simulated Bleeding Risk Warning (Warfarin + Ibuprofen)",
      potentialConcern: "NSAIDs combined with anticoagulants are commonly associated with elevated gastric bleeding risk in medical literature.",
      whyReviewNeeded: "Confirm whether analgesia was prescribed with awareness of active anticoagulation.",
      reviewRecommendation: "Escalate to pharmacist review and contact prescriber before initiating or continuing Ibuprofen.",
      referenceLabel: SIM_SOURCE,
    },
    {
      id: "int-telmisartan-ibuprofen",
      ingredientA: "Telmisartan",
      ingredientB: "Ibuprofen",
      category: "Blood Pressure / Renal Monitoring",
      severity: "moderate",
      title: "Antihypertensive & Renal Check (Telmisartan + Ibuprofen)",
      potentialConcern: "Regular NSAID use alongside an ARB (Telmisartan) may blunt blood-pressure control and warrant renal function monitoring, especially in older adults or dehydration.",
      whyReviewNeeded: "Duration of NSAID use and baseline kidney function determine whether additional monitoring is needed.",
      reviewRecommendation: "Flag for pharmacist review; confirm intended NSAID duration and hydration guidance.",
      referenceLabel: SIM_SOURCE,
    },
    {
      id: "int-levothyroxine-calcium",
      ingredientA: "Levothyroxine",
      ingredientB: "Calcium Carbonate",
      category: "Absorption / Timing Separation",
      severity: "moderate",
      title: "Dose Timing Separation Recommended (Levothyroxine + Calcium)",
      potentialConcern: "Calcium supplements taken close to Levothyroxine may reduce thyroid hormone absorption.",
      whyReviewNeeded: "This is frequently managed through dose spacing rather than discontinuing either medicine.",
      reviewRecommendation: "Ask pharmacist to confirm appropriate spacing (typically several hours apart on the daily schedule).",
      referenceLabel: SIM_SOURCE,
    },
    {
      id: "int-pantoprazole-warfarin",
      ingredientA: "Pantoprazole",
      ingredientB: "Warfarin",
      category: "Monitoring Note",
      severity: "low",
      title: "INR Monitoring Note (Pantoprazole + Warfarin)",
      potentialConcern: "Changes in acid-suppression therapy alongside Warfarin are sometimes monitored via INR checks in practice.",
      whyReviewNeeded: "Included as a low-severity simulated monitoring note for demo visibility.",
      reviewRecommendation: "Review with pharmacist during routine medication reconciliation.",
      referenceLabel: SIM_SOURCE,
    },
    {
      id: "int-warfarin-paracetamol",
      ingredientA: "Warfarin",
      ingredientB: "Paracetamol",
      category: "INR Monitoring (Repeated Dosing)",
      severity: "low",
      title: "INR Check on Prolonged Paracetamol (Warfarin + Paracetamol)",
      potentialConcern: "Occasional short-term Paracetamol is common, while prolonged high daily intake may be flagged for INR follow-up in anticoagulant clinics.",
      whyReviewNeeded: "Total daily dose and expected duration should be checked against the patient's monitoring schedule.",
      reviewRecommendation: "Share duration details with pharmacist during review.",
      referenceLabel: SIM_SOURCE,
    },
    {
      id: "int-atorvastatin-amoxicillin",
      ingredientA: "Atorvastatin",
      ingredientB: "Clavulanic Acid",
      category: "Informational / General Reconciliation",
      severity: "low",
      title: "Short-Course Antibiotic Reconciliation Note",
      potentialConcern: "Simulated low-priority check demonstrating how multi-prescription antibiotic courses are surfaced for reconciliation alongside chronic statin therapy.",
      whyReviewNeeded: "Verifies acute-course start and end dates are documented on the Health Passport.",
      reviewRecommendation: "Confirm antibiotic completion date in Medicine Schedule.",
      referenceLabel: SIM_SOURCE,
    },
  ];

  global.MedGuardData = global.MedGuardData || {};
  global.MedGuardData.SEED_INTERACTION_RULES = SEED_INTERACTION_RULES;
})(window);
