/**
 * MEDGUARD 360 — 4 Offline Sample Prescription Image Presets (SVG Data URLs)
 */
(function (global) {
  "use strict";

  function xmlEsc(v) {
    return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function buildRxSvg(opts) {
    const lines = opts.rxLines
      .map(
        (l, idx) =>
          `<text x="58" y="${258 + idx * 44}" font-family="${opts.handwritten ? "Georgia, serif" : "Inter, Arial, sans-serif"}" font-style="${opts.handwritten ? "italic" : "normal"}" font-size="${opts.handwritten ? 20 : 18}" fill="${opts.handwritten ? "#4A5568" : "#14243A"}" font-weight="${opts.handwritten ? 400 : 600}">${xmlEsc(l)}</text>`
      )
      .join("");
    const defs = opts.handwritten ? `<defs><filter id="ink"><feGaussianBlur stdDeviation="0.55"/></filter></defs>` : "";
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="680" height="480" viewBox="0 0 680 480">${defs}<rect width="680" height="480" rx="14" fill="#FFFFFF"/><rect width="680" height="92" rx="14" fill="${opts.accent}"/><rect y="76" width="680" height="16" fill="${opts.accent}"/><text x="34" y="42" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="700" fill="#FFFFFF">${xmlEsc(opts.hospital)}</text><text x="34" y="68" font-family="Inter, Arial, sans-serif" font-size="14" fill="#E6F0FC">${xmlEsc(opts.doctor)} • ${xmlEsc(opts.qualification)}</text><rect x="526" y="26" width="122" height="32" rx="16" fill="rgba(255,255,255,0.2)"/><text x="587" y="47" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="700" fill="#FFFFFF">SAMPLE DEMO Rx</text><text x="34" y="132" font-family="Inter, Arial, sans-serif" font-size="13" fill="#64748B">PATIENT</text><text x="34" y="154" font-family="Inter, Arial, sans-serif" font-size="17" font-weight="700" fill="#14243A">${xmlEsc(opts.patient)}</text><text x="480" y="132" font-family="Inter, Arial, sans-serif" font-size="13" fill="#64748B">DATE</text><text x="480" y="154" font-family="Inter, Arial, sans-serif" font-size="17" font-weight="700" fill="#14243A">${xmlEsc(opts.date)}</text><line x1="34" y1="176" x2="646" y2="176" stroke="#E2E8F0" stroke-width="1.5"/><text x="34" y="218" font-family="Georgia, serif" font-size="30" font-weight="700" fill="${opts.accent}">Rx</text><g ${opts.handwritten ? 'filter="url(#ink)" opacity="0.88"' : ""}>${lines}</g><line x1="34" y1="408" x2="646" y2="408" stroke="#E2E8F0" stroke-dasharray="4 4" stroke-width="1.5"/><text x="34" y="438" font-family="Inter, Arial, sans-serif" font-size="12" fill="#64748B">${xmlEsc(opts.footer)}</text><text x="560" y="440" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="16" fill="#334155">${xmlEsc(opts.doctor.replace("Dr. ", ""))}</text><text x="560" y="458" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="10" fill="#94A3B8">Authorised Sign (Demo)</text><rect x="1" y="1" width="678" height="478" rx="14" fill="none" stroke="#CBD5E1" stroke-width="1.5"/></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  const SAMPLE_PRESCRIPTION_PRESETS = [
    {
      id: "sample-rx-crocin",
      title: "Prescription 1: Dr. Arvind Mehta",
      subtitle: "Crocin Advance 500 + Pan 40 (Fever / Clinic Visit)",
      badge: "Step 1 of Demo",
      badgeVariant: "blue",
      doctorId: "doc-mehta",
      doctorName: "Dr. Arvind Mehta",
      hospital: "Manipal Care Clinic, Indiranagar",
      diagnosisNote: "Acute viral fever with body ache",
      prescriptionDate: "2026-12-12",
      ocrRawText: "Manipal Care Clinic, Indiranagar\nDr. Arvind Mehta, MBBS, MD\nRx\n1. Tab Crocin Advance 500 mg (Paracetamol) — 1 tab TID after food x 5 days\n2. Tab Pan 40 mg (Pantoprazole) — 1 tab OD before breakfast x 7 days",
      imageSvgDataUrl: buildRxSvg({ hospital: "Manipal Care Clinic, Indiranagar", doctor: "Dr. Arvind Mehta", qualification: "MBBS, MD (Internal Medicine)", date: "12 Dec 2026", patient: "Aarav Sharma (34Y / M)", accent: "#1463D9", rxLines: ["1. Tab Crocin Advance 500 mg — 1-1-1 after food (5 days)", "   [Active: Paracetamol 500 mg]", "2. Tab Pan 40 mg — 1-0-0 before breakfast (7 days)"], footer: "Fictional sample prescription generated for MedGuard 360 demo." }),
      extractedItems: [
        { rawText: "Tab Crocin Advance 500 mg — 1-1-1 after food x 5 days", brandName: "Crocin Advance 500", catalogueId: "med-crocin-500", genericName: "Paracetamol", activeIngredients: [{ name: "Paracetamol", strengthMg: 500, unit: "mg", classTag: "analgesic-antipyretic" }], strengthLabel: "500 mg", dosageForm: "Tablet", frequencyLabel: "1 tab TID (Morning, Afternoon, Night) for 5 days", timesOfDay: ["morning", "afternoon", "night"], durationDays: 5, instructions: "Take after food", confidence: 0.96, needsManualVerification: false, confirmed: true, uncertainFields: [] },
        { rawText: "Tab Pan 40 mg — 1-0-0 before breakfast x 7 days", brandName: "Pan 40", catalogueId: "med-pan-40", genericName: "Pantoprazole", activeIngredients: [{ name: "Pantoprazole", strengthMg: 40, unit: "mg", classTag: "ppi" }], strengthLabel: "40 mg", dosageForm: "Tablet", frequencyLabel: "1 tab OD before breakfast for 7 days", timesOfDay: ["morning"], durationDays: 7, instructions: "30 mins before breakfast", confidence: 0.94, needsManualVerification: false, confirmed: true, uncertainFields: [] },
      ],
    },
    {
      id: "sample-rx-dolo",
      title: "Prescription 2: Dr. Kavita Rao",
      subtitle: "Dolo 650 mg (Triggers Paracetamol Duplicate Check)",
      badge: "Triggers Duplicate",
      badgeVariant: "danger",
      doctorId: "doc-rao",
      doctorName: "Dr. Kavita Rao",
      hospital: "Aster Valley Hospital",
      diagnosisNote: "Acute neck spasm & musculoskeletal pain",
      prescriptionDate: "2026-12-14",
      ocrRawText: "Aster Valley Hospital, Bengaluru\nDr. Kavita Rao, MBBS, MS (Ortho)\nRx\n1. Tab Dolo 650 mg (Paracetamol) — 1 tab BID after food x 5 days\nAdvice: Rest, warm compress",
      imageSvgDataUrl: buildRxSvg({ hospital: "Aster Valley Hospital — Orthopaedics", doctor: "Dr. Kavita Rao", qualification: "MBBS, MS (Orthopaedics)", date: "14 Dec 2026", patient: "Aarav Sharma (34Y / M)", accent: "#0EAAA0", rxLines: ["1. Tab Dolo 650 mg — 1-0-1 after food (5 days)", "   [Active: Paracetamol 650 mg]", "Advice: Warm compress & posture rest. Review in 5 days."], footer: "Second doctor's prescription — triggers live duplicate ingredient check." }),
      extractedItems: [
        { rawText: "Tab Dolo 650 mg — 1-0-1 after food x 5 days", brandName: "Dolo 650", catalogueId: "med-dolo-650", genericName: "Paracetamol", activeIngredients: [{ name: "Paracetamol", strengthMg: 650, unit: "mg", classTag: "analgesic-antipyretic" }], strengthLabel: "650 mg", dosageForm: "Tablet", frequencyLabel: "1 tab BID (Morning, Evening) for 5 days", timesOfDay: ["morning", "evening"], durationDays: 5, instructions: "Take after food", confidence: 0.95, needsManualVerification: false, confirmed: false, uncertainFields: [] },
      ],
    },
    {
      id: "sample-rx-combiflam",
      title: "Prescription 3: Combiflam Combination",
      subtitle: "Ibuprofen 400 + Paracetamol 325 (Multi-ingredient Check)",
      badge: "Dual Alert Demo",
      badgeVariant: "warning",
      doctorId: "doc-rao",
      doctorName: "Dr. Kavita Rao",
      hospital: "Aster Valley Hospital",
      diagnosisNote: "Acute dental / inflammatory pain",
      prescriptionDate: "2026-12-14",
      ocrRawText: "Aster Valley Hospital\nDr. Kavita Rao\nRx\n1. Tab Combiflam (Ibuprofen 400 mg + Paracetamol 325 mg) — 1 tab SOS after food x 3 days",
      imageSvgDataUrl: buildRxSvg({ hospital: "Aster Valley Hospital — Acute Pain Clinic", doctor: "Dr. Kavita Rao", qualification: "MBBS, MS (Orthopaedics)", date: "14 Dec 2026", patient: "Demo Patient", accent: "#D97706", rxLines: ["1. Tab Combiflam (400 mg + 325 mg) — SOS after food", "   [Active: Ibuprofen + Paracetamol]", "Note: Verify existing analgesics & NSAID history."], footer: "Demonstrates fixed-dose combination ingredient expansion & alerts." }),
      extractedItems: [
        { rawText: "Tab Combiflam — 1 tab SOS after food x 3 days", brandName: "Combiflam", catalogueId: "med-combiflam", genericName: "Ibuprofen + Paracetamol", activeIngredients: [{ name: "Ibuprofen", strengthMg: 400, unit: "mg", classTag: "nsaid" }, { name: "Paracetamol", strengthMg: 325, unit: "mg", classTag: "analgesic-antipyretic" }], strengthLabel: "400 mg + 325 mg", dosageForm: "Tablet", frequencyLabel: "As prescribed (max 3 days demo)", timesOfDay: ["evening"], durationDays: 3, instructions: "After food only; check GI sensitivity", confidence: 0.91, needsManualVerification: false, confirmed: false, uncertainFields: [] },
      ],
    },
    {
      id: "sample-rx-handwritten",
      title: "Prescription 4: Low-Confidence Handwritten Slip",
      subtitle: "Demonstrates uncertainty warning & manual correction",
      badge: "Low OCR Demo",
      badgeVariant: "neutral",
      doctorId: "doc-mehta",
      doctorName: "Dr. Arvind Mehta",
      hospital: "Manipal Care Clinic, Indiranagar",
      diagnosisNote: "Unclear handwritten slip requiring manual check",
      prescriptionDate: "2026-12-14",
      ocrRawText: "Rx  Tab A?gm?ntin 625 ??  1 - 0 - 1  x ? d\nTab M?sc?e R?l?x?nt  OD hs",
      imageSvgDataUrl: buildRxSvg({ hospital: "Clinic Prescription Pad (Scan Quality: Low)", doctor: "Dr. Arvind Mehta", qualification: "Handwritten Note Simulation", date: "14 Dec 2026", patient: "Demo Patient", accent: "#475569", handwritten: true, rxLines: ["Tab Augm~tin 625 ??  1 - 0 - 1  x ? days", "Tab (unclear brand) — hs ??", "~ Please verify handwriting before saving ~"], footer: "Simulated low-confidence OCR. Never invents missing dosage fields." }),
      extractedItems: [
        { rawText: "Tab A?gm?ntin 625 ?? 1-0-1 x ? d", brandName: "Augmentin 625 Duo (Verify)", catalogueId: "med-augmentin-625", genericName: "Amoxicillin + Clavulanic Acid", activeIngredients: [{ name: "Amoxicillin", strengthMg: 500, unit: "mg", classTag: "penicillin" }, { name: "Clavulanic Acid", strengthMg: 125, unit: "mg", classTag: "beta-lactamase-inhibitor" }], strengthLabel: "500 mg + 125 mg", dosageForm: "Tablet", frequencyLabel: "As prescribed — verify duration manually", timesOfDay: ["morning", "night"], durationDays: undefined, instructions: "Verify handwritten strength & allergy history", confidence: 0.52, needsManualVerification: true, confirmed: false, uncertainFields: ["brandName", "durationDays"] },
        { rawText: "Tab M?sc?e R?l?x?nt OD hs", brandName: "Unreadable Tablet Entry", genericName: "Manual verification required", activeIngredients: [], strengthLabel: "", dosageForm: "Tablet", frequencyLabel: "As prescribed", timesOfDay: [], durationDays: undefined, confidence: 0.31, needsManualVerification: true, confirmed: false, uncertainFields: ["brandName", "activeIngredients", "strengthLabel", "timesOfDay", "durationDays"] },
      ],
    },
  ];

  global.MedGuardData = global.MedGuardData || {};
  global.MedGuardData.SAMPLE_PRESCRIPTION_PRESETS = SAMPLE_PRESCRIPTION_PRESETS;
})(window);
