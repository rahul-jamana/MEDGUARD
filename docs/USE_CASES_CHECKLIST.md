# MEDGUARD 360 — Verified Real-World Use Cases Checklist

1. **Multi-Doctor Duplicate Paracetamol Catch (`pat-aarav`)**:
   - *Crocin Advance 500* (Dr. Mehta) + *Dolo 650* (Dr. Rao) flagged under shared `Paracetamol`, with combined daily scheduled load computed (`2,800 mg/day`).
2. **Fixed-Dose Combination Expansion (`Combiflam`)**:
   - Scanning or checking *Combiflam* automatically expands both `Ibuprofen 400 mg` and `Paracetamol 325 mg` into duplicate & interaction checks.
3. **Post-Surgery Hospital Discharge Reconciliation (`pat-rajesh`)**:
   - Post-TKR discharge analgesic (*Combiflam*) triggers high-priority interaction against chronic *Ecosprin 75* (`Aspirin + Ibuprofen`), moderate BP/renal check against *Telma 40*, and mild GI sensitivity alert — all tied to the discharge checklist.
4. **Severe Drug Allergy Hold (`pat-vikram`)**:
   - Scanned *Augmentin 625 Duo* (`Amoxicillin`) triggers a `CRITICAL` allergy conflict against Vikram's documented Penicillin allergy.
5. **Timed Absorption Spacing Verified (`pat-sunita`)**:
   - *Thyronorm 50* (06:30 AM) + *Shelcal 500* (01:45 PM) demonstrates a resolved/reviewed pharmacist audit trail confirming 7-hour spacing.
6. **Clean Pediatric State Without False Alarms (`pat-ananya`)**:
   - Single *Okacet* entry produces `0` drug alerts while preserving documented peanut allergy and clarifying that absence of a demo alert ≠ guaranteed clinical safety.
7. **Low-Confidence Handwritten Rx Safety**:
   - Handwritten preset / illegible OCR leaves unknown strengths blank (`needsManualVerification: true`) and excludes incomplete items from auto-scheduling until verified.
8. **Real PNG Prescription Browser OCR**:
   - `assets/sample-prescription-dolo-crocin.png` runs live through `Tesseract.js` and maps extracted lines to `Dolo 650`, `Pan 40`, and `Crocin Advance 500`.
9. **Elderly Voice Readout & Live Interactive Reminder**:
   - Browser Web Speech API reads scheduled doses aloud; Live Reminder plays a gentle Web Audio chime with Take / Skip / Snooze actions updating `MedGuardState`.
10. **Refill Countdowns & Generic Cost Transparency**:
    - Tracks remaining days on active courses, shows lower-cost verified equivalence peers in INR, and enforces pharmacist confirmation before switching.
11. **Emergency QR Privacy Enforcement**:
    - Toggling Conditions, Medicines, Contacts, or Notes immediately regenerates the offline QR payload and emergency card PDF.
12. **Global `Ctrl+K` Search, Caregiver Copy & Demo Reset**:
    - Quick jump across all 15 modules / 5 patients / 24 meds, clipboard summary formatting, and 1-click full state reset.
