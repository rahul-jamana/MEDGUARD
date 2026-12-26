# MEDGUARD 360 — System Architecture & Clinical Safeguards

## 1. Pure Client-Side SPA Architecture

MEDGUARD 360 runs as a single-page hash-routed web application (`index.html`) so that `window.MedGuardState` stays intact in memory across all 16 routes without relying on `localStorage`, `sessionStorage`, or a backend database.

### Global Namespaces
- `window.MedGuardEvents`: EventEmitter (`on`, `off`, `emit`) notifying the router whenever state mutates (`state:changed`).
- `window.MedGuardState`: Single source of truth holding patients, doctors, medicine catalogue, pharmacies, prescriptions, medications, interaction rules, pharmacist reviews, dose logs, diagnostics, 90-day health readings, discharge records, consultations, appointments, activity log, and UI/accessibility settings.
- `window.MedGuardServices`:
  - `medicine-matcher.js`: Token + brand-word + strength matching against the 24-entry seeded Indian medicine catalogue (never treats numeric strengths as standalone brand words).
  - `duplicate-detector.js`: Groups active/pending medications by normalized active ingredient across multiple doctors/prescriptions.
  - `interaction-engine.js`: Runs duplicate detection + sample interaction rules + drug allergy class-keyword cross-checks + incomplete-data warnings, merged with Pharmacist Review status.
  - `dose-calculator.js`: Sums scheduled daily mg per shared active ingredient (`totalDailyMg`), computes refill countdowns, generic price deltas, and BMI/readiness.
  - `ocr-service.js`: Runs browser-side `Tesseract.js` OCR with uncertainty fallback (never invents missing dosages).
  - `speech-service.js`: Reads daily medicine schedules aloud via browser `speechSynthesis` for elderly accessibility.
  - `pdf-generator.js` & `qr-generator.js`: Offline PDF export (`jsPDF` + `AutoTable`) and offline QR generation (`QRCode.js`).
  - `analytics.js`: Dynamically computes all Overview Dashboard KPIs and Healthcare Analytics series from `window.MedGuardState`.

## 2. How Modules Stay Synchronized

```text
[Prescription Scanner] ──▶ State.addScannedPrescription()
                                │
                                ▼
                    [window.MedGuardState] ──▶ MedGuardEvents.emit("state:changed")
                                │
       ┌────────────────────────┼────────────────────────┐
       ▼                        ▼                        ▼
[Medicine Guardian]    [Overview Dashboard]     [Schedule & Passport]
- Duplicate alert      - Active Meds KPI        - Morning/Night slots
- 2,800 mg/day load    - Pending Reviews KPI    - Refill countdowns
- Pharmacist Queue     - Timeline & Charts      - PDF & Caregiver Copy
```

## 3. Clinical Safeguards Built Into Every Screen

1. **Non-prescribing boundary**: Never recommends starting, stopping, or altering dosages.
2. **Pharmacist verification separation**: Automated flags enter the `PharmacistReview` queue separately from human decisions (`reviewed`, `clarification_requested`, `dismissed`).
3. **No false reassurance**: Empty safety results explicitly state *"No known alert in the sample dataset — absence of an alert does not guarantee safety."*
4. **Generic neutrality**: Generic Medicine Finder only groups items sharing a verified `equivalenceGroupId` in the demo catalogue and requires pharmacist confirmation.
5. **OCR safety**: Unclear handwritten text triggers an uncertainty warning with blank editable fields rather than fabricating dosages.
