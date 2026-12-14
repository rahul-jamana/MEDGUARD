/**
 * MEDGUARD 360 — Diagnostics, 90-day Health Readings, Discharge, Consults, Appointments & Dose Logs
 */
(function (global) {
  "use strict";

  const { isoDaysAgo, isoDaysFromNow } = global.MedGuardUtils;

  function buildSeedDiagnostics() {
    return [
      { id: "lab-001", patientId: "pat-aarav", testName: "Complete Blood Count (CBC)", category: "CBC", labName: "VedaHealth Labs, Indiranagar (Demo)", orderedByDoctorId: "doc-mehta", doctorNameSnapshot: "Dr. Arvind Mehta", testDate: isoDaysAgo(4), status: "doctor_reviewed", doctorReviewStatus: "reviewed", summaryNote: "Sample demo report attached for acute fever workup; physician review completed.", parameters: [{ name: "Haemoglobin", value: 14.6, unit: "g/dL", referenceRange: "13.0 – 17.0", flag: "normal" }, { name: "Total WBC Count", value: 9.8, unit: "×10³/µL", referenceRange: "4.0 – 11.0", flag: "normal" }, { name: "Platelet Count", value: 218, unit: "×10³/µL", referenceRange: "150 – 410", flag: "normal" }, { name: "ESR", value: 18, unit: "mm/hr", referenceRange: "0 – 15", flag: "borderline" }], fileName: "aarav-cbc-demo.pdf" },
      { id: "lab-002", patientId: "pat-aarav", testName: "Lipid Profile (Preventive)", category: "Lipid Profile", labName: "VedaHealth Labs, Indiranagar (Demo)", orderedByDoctorId: "doc-nair", doctorNameSnapshot: "Dr. Sanjay Kulkarni", testDate: isoDaysAgo(36), status: "doctor_reviewed", doctorReviewStatus: "reviewed", summaryNote: "Baseline preventive cholesterol panel. Discuss lifestyle plan at routine visit.", parameters: [{ name: "Total Cholesterol", value: 194, unit: "mg/dL", referenceRange: "< 200", flag: "normal" }, { name: "LDL Cholesterol", value: 122, unit: "mg/dL", referenceRange: "< 100", flag: "borderline" }, { name: "HDL Cholesterol", value: 46, unit: "mg/dL", referenceRange: "> 40", flag: "normal" }, { name: "Triglycerides", value: 138, unit: "mg/dL", referenceRange: "< 150", flag: "normal" }], fileName: "aarav-lipid-demo.pdf" },
      { id: "lab-003", patientId: "pat-aarav", testName: "Vitamin D (25-OH) & B12", category: "Vitamin D", labName: "Aster Valley Diagnostics (Demo)", orderedByDoctorId: "doc-mehta", doctorNameSnapshot: "Dr. Arvind Mehta", testDate: isoDaysAgo(70), status: "completed", doctorReviewStatus: "pending", followUpDate: isoDaysFromNow(5), summaryNote: "Sample values recorded; awaiting routine consultation discussion.", parameters: [{ name: "Vitamin D (25-OH)", value: 22.4, unit: "ng/mL", referenceRange: "30 – 100", flag: "low" }, { name: "Vitamin B12", value: 312, unit: "pg/mL", referenceRange: "200 – 900", flag: "normal" }], fileName: "aarav-vitd-demo.pdf" },
      { id: "lab-004", patientId: "pat-aarav", testName: "Liver Function Test (Follow-up)", category: "Other", labName: "VedaHealth Labs, Indiranagar (Demo)", orderedByDoctorId: "doc-mehta", doctorNameSnapshot: "Dr. Arvind Mehta", testDate: isoDaysFromNow(6), status: "scheduled", doctorReviewStatus: "pending", followUpDate: isoDaysFromNow(8), summaryNote: "Upcoming demo test reminder scheduled after acute medication review.", parameters: [] },
      { id: "lab-005", patientId: "pat-rajesh", testName: "HbA1c (Glycated Haemoglobin)", category: "HbA1c", labName: "Sakra Endocrine Lab (Demo)", orderedByDoctorId: "doc-iyer", doctorNameSnapshot: "Dr. Priya Iyer", testDate: isoDaysAgo(29), status: "doctor_reviewed", doctorReviewStatus: "reviewed", summaryNote: "Quarterly diabetes monitoring marker (sample data).", parameters: [{ name: "HbA1c", value: 7.1, unit: "%", referenceRange: "< 6.5 (general ref)", flag: "borderline" }, { name: "Estimated Avg Glucose", value: 157, unit: "mg/dL", referenceRange: "—", flag: "normal" }], fileName: "rajesh-hba1c-demo.pdf" },
      { id: "lab-006", patientId: "pat-rajesh", testName: "Fasting & Post-Prandial Blood Glucose", category: "Blood Glucose", labName: "Sakra Endocrine Lab (Demo)", orderedByDoctorId: "doc-iyer", doctorNameSnapshot: "Dr. Priya Iyer", testDate: isoDaysAgo(14), status: "completed", doctorReviewStatus: "follow_up_requested", followUpDate: isoDaysFromNow(4), summaryNote: "Sample blood glucose reading shared with endocrinologist prior to follow-up.", parameters: [{ name: "Fasting Glucose", value: 128, unit: "mg/dL", referenceRange: "70 – 99", flag: "high" }, { name: "PP Glucose (2 hr)", value: 174, unit: "mg/dL", referenceRange: "< 140", flag: "high" }], fileName: "rajesh-glucose-demo.pdf" },
      { id: "lab-007", patientId: "pat-rajesh", testName: "Lipid Profile", category: "Lipid Profile", labName: "Narayana Diagnostics (Demo)", orderedByDoctorId: "doc-nair", doctorNameSnapshot: "Dr. Sanjay Kulkarni", testDate: isoDaysAgo(22), status: "doctor_reviewed", doctorReviewStatus: "reviewed", summaryNote: "Cardiac risk monitoring panel (sample values).", parameters: [{ name: "Total Cholesterol", value: 178, unit: "mg/dL", referenceRange: "< 200", flag: "normal" }, { name: "LDL Cholesterol", value: 92, unit: "mg/dL", referenceRange: "< 100", flag: "normal" }, { name: "HDL Cholesterol", value: 44, unit: "mg/dL", referenceRange: "> 40", flag: "normal" }, { name: "Triglycerides", value: 146, unit: "mg/dL", referenceRange: "< 150", flag: "normal" }], fileName: "rajesh-lipid-demo.pdf" },
      { id: "lab-008", patientId: "pat-rajesh", testName: "Kidney Function Test (RFT) & Creatinine", category: "Kidney Function", labName: "Aster Valley Hospital Lab (Demo)", orderedByDoctorId: "doc-rao", doctorNameSnapshot: "Dr. Kavita Rao", testDate: isoDaysAgo(12), status: "completed", doctorReviewStatus: "pending", followUpDate: isoDaysFromNow(3), summaryNote: "Pre-discharge baseline panel (demo). Review alongside any NSAID prescription.", parameters: [{ name: "Serum Creatinine", value: 1.08, unit: "mg/dL", referenceRange: "0.7 – 1.3", flag: "normal" }, { name: "Blood Urea", value: 29, unit: "mg/dL", referenceRange: "15 – 45", flag: "normal" }, { name: "eGFR (calc)", value: 74, unit: "mL/min/1.73m²", referenceRange: "> 60", flag: "normal" }], fileName: "rajesh-rft-demo.pdf" },
      { id: "lab-009", patientId: "pat-sunita", testName: "Thyroid Profile (TSH, Free T3, Free T4)", category: "Thyroid Profile", labName: "Sakra Endocrine Lab (Demo)", orderedByDoctorId: "doc-iyer", doctorNameSnapshot: "Dr. Priya Iyer", testDate: isoDaysAgo(41), status: "doctor_reviewed", doctorReviewStatus: "reviewed", summaryNote: "Routine thyroid follow-up panel (demo data).", parameters: [{ name: "TSH", value: 3.2, unit: "µIU/mL", referenceRange: "0.4 – 4.5", flag: "normal" }, { name: "Free T4", value: 1.24, unit: "ng/dL", referenceRange: "0.8 – 1.8", flag: "normal" }, { name: "Free T3", value: 2.9, unit: "pg/mL", referenceRange: "2.3 – 4.2", flag: "normal" }], fileName: "sunita-thyroid-demo.pdf" },
      { id: "lab-010", patientId: "pat-sunita", testName: "Vitamin D (25-OH) Level", category: "Vitamin D", labName: "VedaHealth Labs, Indiranagar (Demo)", orderedByDoctorId: "doc-mehta", doctorNameSnapshot: "Dr. Arvind Mehta", testDate: isoDaysAgo(18), status: "completed", doctorReviewStatus: "pending", followUpDate: isoDaysFromNow(9), summaryNote: "Follow-up pending physician review; demo values only.", parameters: [{ name: "Vitamin D (25-OH)", value: 26.8, unit: "ng/mL", referenceRange: "30 – 100", flag: "low" }, { name: "Serum Calcium", value: 9.2, unit: "mg/dL", referenceRange: "8.5 – 10.2", flag: "normal" }], fileName: "sunita-vitd-demo.pdf" },
    ];
  }

  function wave(seed, idx, amp) {
    return Math.sin(idx * 0.43 + seed) * amp * 0.6 + Math.cos(idx * 0.91 + seed * 1.7) * amp * 0.4;
  }

  function buildSeedHealthReadings() {
    const readings = [];
    for (let i = 89; i >= 0; i--) {
      const date = isoDaysAgo(i);
      const idx = 89 - i;
      readings.push({ id: `hr-aarav-${date}`, patientId: "pat-aarav", date, systolicBP: Math.round(130 - idx * 0.06 + wave(1.1, idx, 4)), diastolicBP: Math.round(84 - idx * 0.03 + wave(2.2, idx, 3)), bloodGlucoseFasting: Math.round(93 + wave(3.3, idx, 5)), bloodGlucosePP: Math.round(124 + wave(3.7, idx, 9)), weightKg: Number((77.4 - idx * 0.012 + wave(0.8, idx, 0.25)).toFixed(1)), heartRate: Math.round(72 + wave(1.9, idx, 5)), adherencePct: Math.min(100, Math.max(70, Math.round(91 + wave(4.1, idx, 10)))) });
      readings.push({ id: `hr-rajesh-${date}`, patientId: "pat-rajesh", date, systolicBP: Math.round(139 - idx * 0.07 + wave(2.3, idx, 6)), diastolicBP: Math.round(88 - idx * 0.04 + wave(1.4, idx, 4)), bloodGlucoseFasting: Math.round(134 - idx * 0.1 + wave(5.2, idx, 12)), bloodGlucosePP: Math.round(182 - idx * 0.14 + wave(6.1, idx, 16)), weightKg: Number((80.6 - idx * 0.016 + wave(2.9, idx, 0.3)).toFixed(1)), heartRate: Math.round(76 + wave(3.2, idx, 5)), adherencePct: Math.min(100, Math.max(62, Math.round(86 + wave(5.7, idx, 13)))) });
      if (i < 45) {
        readings.push({ id: `hr-sunita-${date}`, patientId: "pat-sunita", date, systolicBP: Math.round(122 + wave(0.5, idx, 4)), diastolicBP: Math.round(78 + wave(0.9, idx, 3)), bloodGlucoseFasting: Math.round(96 + wave(2.1, idx, 5)), weightKg: Number((62.9 - (idx - 45) * 0.01 + wave(1.2, idx, 0.2)).toFixed(1)), heartRate: Math.round(70 + wave(1.7, idx, 4)), adherencePct: Math.min(100, Math.max(80, Math.round(95 + wave(2.8, idx, 6)))) });
      }
    }
    return readings;
  }

  function buildSeedDischargeRecords() {
    return [
      {
        id: "dis-001", patientId: "pat-rajesh", hospitalName: "Aster Valley Hospital, Whitefield", department: "Orthopaedics & Joint Replacement", admissionDate: isoDaysAgo(14), dischargeDate: isoDaysAgo(11), attendingDoctorId: "doc-rao", attendingDoctorName: "Dr. Kavita Rao", primaryReason: "Right Total Knee Replacement (TKR) for severe osteoarthritis",
        dischargeSummary: "Uncomplicated right cemented TKR performed under spinal anaesthesia. Patient mobilized with walker support on post-op day 1. Discharged haemodynamically stable with home physiotherapy, surgical dressing care protocol, and reconciled diabetes/hypertension schedule.",
        stage: "recovery_active", dischargeMedicationIds: ["m-rajesh-combiflam", "m-rajesh-pantocid"],
        woundCareNotes: "Keep dressing dry and intact. Inspect daily for redness, warmth, swelling, or discharge. Suture removal scheduled at follow-up.",
        physioNotes: "Quad sets and ankle pumps 3×/day. Assisted hallway walking with walker twice daily for 10–15 minutes.",
        warningSignsToWatch: ["Fever above 100.4°F (38°C)", "Increasing redness, warmth, or fluid oozing from incision", "Sudden calf swelling, tenderness, or shortness of breath"],
        tasks: [
          { id: "rt-1", category: "medication", title: "Complete pharmacist safety check on Combiflam vs Ecosprin 75", dueDate: isoDaysAgo(0), completed: false, notes: "Linked directly to Medicine Guardian review queue (rev-002)." },
          { id: "rt-2", category: "wound_care", title: "Morning sterile dressing inspection (no moisture / redness)", dueDate: isoDaysAgo(0), completed: true, completedAt: `${isoDaysAgo(0)}T08:40:00`, notes: "Checked by Aarav — skin clean and dry." },
          { id: "rt-3", category: "physiotherapy", title: "Session 1: Knee flexion & quad strengthening (20 mins)", dueDate: isoDaysAgo(0), completed: true, completedAt: `${isoDaysAgo(0)}T10:15:00` },
          { id: "rt-4", category: "physiotherapy", title: "Session 2: Assisted walker hallway walk (15 mins)", dueDate: isoDaysAgo(0), completed: false },
          { id: "rt-5", category: "monitoring", title: "Log fasting glucose and evening blood pressure", dueDate: isoDaysAgo(0), completed: true, completedAt: `${isoDaysAgo(0)}T07:50:00` },
          { id: "rt-6", category: "wound_care", title: "Orthopaedic suture-check & X-ray review appointment", dueDate: isoDaysFromNow(3), completed: false },
          { id: "rt-7", category: "diet", title: "Maintain hydration (2L water) & balanced protein intake", dueDate: isoDaysFromNow(1), completed: false },
        ],
        caregiverUpdates: [
          { id: "cu-1", author: "Aarav Sharma", role: "Primary Caregiver (Son)", timestamp: `${isoDaysAgo(0)}T10:20:00`, message: "Completed morning physiotherapy session with minimal discomfort. Dressing looks dry." },
          { id: "cu-2", author: "Sunita Sharma", role: "Caregiver (Spouse)", timestamp: `${isoDaysAgo(1)}T19:45:00`, message: "Walked 12 minutes in the corridor with walker. Held evening Combiflam until pharmacist review." },
          { id: "cu-3", author: "Dr. Kavita Rao's Clinic", role: "Care Coordinator (Demo)", timestamp: `${isoDaysAgo(3)}T14:00:00`, message: "Confirmed follow-up slot in 3 days for incision inspection and physiotherapy progression." },
        ],
      },
    ];
  }

  function buildSeedConsultations() {
    return [
      { id: "con-1", patientId: "pat-aarav", doctorId: "doc-mehta", doctorName: "Dr. Arvind Mehta", specialty: "Internal Medicine", hospital: "Manipal Care Clinic, Indiranagar", date: isoDaysAgo(4), chiefComplaint: "Fever (100.8°F) and body ache for 2 days", summary: "Supportive antipyretic therapy, CBC baseline ordered, hydration advised.", followUpDate: isoDaysFromNow(3) },
      { id: "con-2", patientId: "pat-aarav", doctorId: "doc-rao", doctorName: "Dr. Kavita Rao", specialty: "Orthopaedics & Joint Care", hospital: "Aster Valley Hospital", date: isoDaysAgo(2), chiefComplaint: "Acute neck stiffness and pain", summary: "Walk-in ortho evaluation; prescribed analgesic & muscle relaxant. Prior prescription was unavailable during visit." },
      { id: "con-3", patientId: "pat-rajesh", doctorId: "doc-iyer", doctorName: "Dr. Priya Iyer", specialty: "Endocrinology & Diabetes", hospital: "Sakra Endocrine Institute", date: isoDaysAgo(28), chiefComplaint: "Quarterly diabetes review", summary: "Continue Glycomet 500 SR; track morning fasting readings during post-surgery recovery.", followUpDate: isoDaysFromNow(14) },
      { id: "con-4", patientId: "pat-sunita", doctorId: "doc-iyer", doctorName: "Dr. Priya Iyer", specialty: "Endocrinology & Diabetes", hospital: "Sakra Endocrine Institute", date: isoDaysAgo(40), chiefComplaint: "Routine thyroid check", summary: "TSH within lab reference interval. Maintain Thyronorm 50 empty stomach.", followUpDate: isoDaysFromNow(50) },
    ];
  }

  function buildSeedAppointments() {
    return [
      { id: "apt-1", patientId: "pat-rajesh", doctorId: "doc-rao", doctorName: "Dr. Kavita Rao", specialty: "Orthopaedics", date: isoDaysFromNow(3), time: "10:30 AM", hospital: "Aster Valley Hospital", purpose: "Post-TKR wound check & suture removal review", status: "upcoming" },
      { id: "apt-2", patientId: "pat-aarav", doctorId: "doc-mehta", doctorName: "Dr. Arvind Mehta", specialty: "Internal Medicine", date: isoDaysFromNow(5), time: "06:00 PM", hospital: "Manipal Care Clinic", purpose: "Follow-up on fever resolution & medication reconciliation", status: "upcoming" },
      { id: "apt-3", patientId: "pat-sunita", doctorId: "doc-mehta", doctorName: "Dr. Arvind Mehta", specialty: "Internal Medicine", date: isoDaysFromNow(9), time: "11:15 AM", hospital: "Manipal Care Clinic", purpose: "Vitamin D lab review", status: "upcoming" },
      { id: "apt-4", patientId: "pat-rajesh", doctorId: "doc-iyer", doctorName: "Dr. Priya Iyer", specialty: "Endocrinology", date: isoDaysFromNow(14), time: "09:45 AM", hospital: "Sakra Endocrine Institute", purpose: "Post-op glycemic control & HbA1c planning", status: "upcoming" },
    ];
  }

  function buildSeedDoseLogs() {
    const today = isoDaysAgo(0);
    const logs = [
      { id: "dl-1", patientId: "pat-aarav", medicationId: "m-aarav-pan40", date: today, slot: "morning", scheduledTime: "07:30 AM", status: "taken", loggedAt: `${today}T07:35:00` },
      { id: "dl-2", patientId: "pat-aarav", medicationId: "m-aarav-telma", date: today, slot: "morning", scheduledTime: "08:00 AM", status: "taken", loggedAt: `${today}T08:04:00` },
      { id: "dl-3", patientId: "pat-aarav", medicationId: "m-aarav-crocin", date: today, slot: "morning", scheduledTime: "08:30 AM", status: "taken", loggedAt: `${today}T08:36:00` },
      { id: "dl-4", patientId: "pat-aarav", medicationId: "m-aarav-dolo", date: today, slot: "morning", scheduledTime: "09:00 AM", status: "skipped", loggedAt: `${today}T09:10:00`, note: "Paused pending pharmacist duplicate Paracetamol review" },
      { id: "dl-5", patientId: "pat-rajesh", medicationId: "m-rajesh-pantocid", date: today, slot: "morning", scheduledTime: "07:30 AM", status: "taken", loggedAt: `${today}T07:32:00` },
      { id: "dl-6", patientId: "pat-rajesh", medicationId: "m-rajesh-telma", date: today, slot: "morning", scheduledTime: "08:00 AM", status: "taken", loggedAt: `${today}T08:05:00` },
      { id: "dl-7", patientId: "pat-rajesh", medicationId: "m-rajesh-glycomet", date: today, slot: "morning", scheduledTime: "08:30 AM", status: "taken", loggedAt: `${today}T08:40:00` },
      { id: "dl-8", patientId: "pat-sunita", medicationId: "m-sunita-thyronorm", date: today, slot: "morning", scheduledTime: "06:30 AM", status: "taken", loggedAt: `${today}T06:33:00` },
    ];
    for (let d = 1; d <= 6; d++) {
      const dt = isoDaysAgo(d);
      logs.push({ id: `dl-hist-aarav-crocin-${d}`, patientId: "pat-aarav", medicationId: "m-aarav-crocin", date: dt, slot: "night", scheduledTime: "09:30 PM", status: d === 3 ? "skipped" : "taken", loggedAt: `${dt}T21:40:00`, note: d === 3 ? "Forgot after late dinner" : undefined });
      logs.push({ id: `dl-hist-rajesh-atorva-${d}`, patientId: "pat-rajesh", medicationId: "m-rajesh-atorva", date: dt, slot: "night", scheduledTime: "09:30 PM", status: d === 2 ? "skipped" : "taken", loggedAt: `${dt}T21:35:00`, note: d === 2 ? "Hospital dressing fatigue" : undefined });
    }
    return logs;
  }

  function buildSeedActivityLog() {
    return [
      { id: "act-1", patientId: "pat-aarav", type: "alert_detected", title: "Duplicate Active Ingredient Flagged", description: "Paracetamol detected across Crocin Advance 500 (Dr. Mehta) and Dolo 650 (Dr. Rao).", timestamp: `${isoDaysAgo(2)}T16:10:00`, actor: "Medicine Guardian Engine", relatedModule: "/medicine-guardian" },
      { id: "act-2", patientId: "pat-aarav", type: "prescription_added", title: "Prescription Added — Dr. Kavita Rao", description: "Aster Valley Hospital ortho prescription (rx-102) added to Aarav's unified profile.", timestamp: `${isoDaysAgo(2)}T16:08:00`, actor: "Aarav Sharma", relatedModule: "/prescription-scanner" },
      { id: "act-3", patientId: "pat-aarav", type: "lab_uploaded", title: "CBC Report Reviewed", description: "Complete Blood Count report reviewed by Dr. Arvind Mehta.", timestamp: `${isoDaysAgo(3)}T11:30:00`, actor: "Dr. Arvind Mehta", relatedModule: "/diagnostics" },
      { id: "act-4", patientId: "pat-aarav", type: "consultation", title: "Consultation — Internal Medicine", description: "Visited Manipal Care Clinic for acute viral fever and body ache (rx-101).", timestamp: `${isoDaysAgo(4)}T18:15:00`, actor: "Dr. Arvind Mehta", relatedModule: "/health-passport" },
      { id: "act-5", patientId: "pat-rajesh", type: "discharge_updated", title: "Post-TKR Recovery Checklist Updated", description: "Morning wound inspection & physiotherapy session logged by caregiver.", timestamp: `${isoDaysAgo(0)}T10:15:00`, actor: "Aarav Sharma", relatedModule: "/discharge-care" },
      { id: "act-6", patientId: "pat-rajesh", type: "alert_detected", title: "Discharge Medication Interaction Check", description: "Combiflam (Ibuprofen) flagged alongside Ecosprin 75 (Aspirin) for pharmacist review.", timestamp: `${isoDaysAgo(1)}T10:30:00`, actor: "Medicine Guardian Engine", relatedModule: "/medicine-guardian" },
      { id: "act-7", patientId: "pat-vikram", type: "alert_detected", title: "Allergy Cross-Check Alert", description: "Augmentin 625 Duo (Amoxicillin) conflicts with severe documented Penicillin allergy.", timestamp: `${isoDaysAgo(1)}T11:45:00`, actor: "Medicine Guardian Engine", relatedModule: "/medicine-guardian" },
      { id: "act-8", patientId: "pat-sunita", type: "medicine_reviewed", title: "Pharmacist Verified Dose Spacing", description: "R. Deshmukh confirmed 7-hour gap between Thyronorm 50 and Shelcal 500.", timestamp: `${isoDaysAgo(13)}T11:20:00`, actor: "R. Deshmukh, B.Pharm", relatedModule: "/medicine-guardian" },
    ];
  }

  global.MedGuardData = global.MedGuardData || {};
  global.MedGuardData.buildSeedDiagnostics = buildSeedDiagnostics;
  global.MedGuardData.buildSeedHealthReadings = buildSeedHealthReadings;
  global.MedGuardData.buildSeedDischargeRecords = buildSeedDischargeRecords;
  global.MedGuardData.buildSeedConsultations = buildSeedConsultations;
  global.MedGuardData.buildSeedAppointments = buildSeedAppointments;
  global.MedGuardData.buildSeedDoseLogs = buildSeedDoseLogs;
  global.MedGuardData.buildSeedActivityLog = buildSeedActivityLog;
})(window);
