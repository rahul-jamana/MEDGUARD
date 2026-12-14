/**
 * MEDGUARD 360 — 7 Deterministic Hackathon Demo Scenarios
 */
(function (global) {
  "use strict";

  const DEMO_SCENARIOS = [
    { id: "default_ecosystem", label: "Full Family Ecosystem (Default)", shortLabel: "Full Demo", description: "Starts on Aarav Sharma with multi-doctor prescriptions, duplicate Paracetamol warning, and full family dataset.", patientId: "pat-aarav", expectedOutcome: "Duplicate ingredient + pending pharmacist review + incomplete entry active", badgeColor: "blue", recommendedRoute: "/dashboard" },
    { id: "duplicate_ingredient", label: "Duplicate Ingredient Detected", shortLabel: "Duplicate", description: "Crocin Advance 500 (Dr. Mehta) + Dolo 650 (Dr. Rao) both contain Paracetamol on Aarav's unified profile.", patientId: "pat-aarav", expectedOutcome: "WARNING: Duplicate Active Ingredient (Paracetamol) across 2 brands", badgeColor: "red", recommendedRoute: "/medicine-guardian" },
    { id: "drug_interaction", label: "Potential Interaction Detected", shortLabel: "Interaction", description: "Rajesh Sharma post-TKR discharge: Ecosprin 75 (Aspirin) + Combiflam (Ibuprofen + Paracetamol) + Telma 40.", patientId: "pat-rajesh", expectedOutcome: "High priority simulated interaction flag + mild GI sensitivity note", badgeColor: "amber", recommendedRoute: "/medicine-guardian" },
    { id: "no_known_alert", label: "No Known Alert in Sample Dataset", shortLabel: "No Known Alert", description: "Ananya Sharma (Child): single Cetirizine syrup entry — demonstrates clear non-alarmist empty safety state.", patientId: "pat-ananya", expectedOutcome: "0 sample alerts (absence ≠ guaranteed safety)", badgeColor: "green", recommendedRoute: "/medicine-guardian" },
    { id: "allergy_warning", label: "Allergy Warning (Penicillin)", shortLabel: "Allergy", description: "Vikram Nair has severe documented Penicillin allergy while scanned prescription lists Augmentin 625 Duo.", patientId: "pat-vikram", expectedOutcome: "CRITICAL allergy conflict flag on Amoxicillin", badgeColor: "red", recommendedRoute: "/medicine-guardian" },
    { id: "pending_review", label: "Pending Pharmacist Review Queue", shortLabel: "Pending Review", description: "Pharmacist review queue focused on Aarav's pending Paracetamol duplicate.", patientId: "pat-aarav", expectedOutcome: "Highlights approve / clarify / dismiss buttons", badgeColor: "amber", recommendedRoute: "/medicine-guardian" },
    { id: "completed_review", label: "Completed Pharmacist Review", shortLabel: "Completed Review", description: "Sunita Sharma: Thyronorm 50 + Shelcal 500 timing separation verified by R. Deshmukh.", patientId: "pat-sunita", expectedOutcome: "Resolved safety alert with full audit trail", badgeColor: "teal", recommendedRoute: "/medicine-guardian" },
  ];

  global.MedGuardData = global.MedGuardData || {};
  global.MedGuardData.DEMO_SCENARIOS = DEMO_SCENARIOS;
})(window);
