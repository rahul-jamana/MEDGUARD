# MEDGUARD 360 — 3-Minute Live Hackathon Demo Script

Use this exact sequence during judging so every feature proves unified cross-module behavior:

1. **Landing Page (`#/`) — 20 seconds**
   - Show the live Medicine Guardian preview card and tagline: *"One Patient. One Health Profile. Complete Healthcare Intelligence."*
   - Click **Start Guided Pitch Tour** (or navigate to **`#/dashboard`**).

2. **Overview Dashboard (`#/dashboard`) — 30 seconds**
   - Point out that every KPI (`5` patients, active meds, scheduled doses, pending reviews, safety alerts) is computed dynamically.
   - Toggle a morning/afternoon dose **Taken** and show the Scheduled Today counter update immediately.
   - Click **Read Aloud** on Today's Medicine Schedule to demonstrate elderly accessibility voice readout.

3. **Prescription Scanner (`#/prescription-scanner`) — 45 seconds**
   - Click **Run Live Tesseract OCR on Sample PNG** (uses `assets/sample-prescription-dolo-crocin.png` in browser!) OR click **Prescription 1 (Dr. Mehta)** and **Prescription 2 (Dr. Rao)**.
   - Click **Edit** on a medicine row to show manual verification, then click **Run Medicine Safety Check**.

4. **Medicine Guardian & Pharmacist Review (`#/medicine-guardian`) — 50 seconds**
   - Show **WARNING: Duplicate Active Ingredient — Paracetamol** (`"Two different medicine brands contain Paracetamol."`) alongside the **Cumulative Daily Active-Ingredient Load Meter** (`2,800 mg/day scheduled` across *Crocin Advance 500* + *Dolo 650*).
   - Switch to **Pharmacist Review Queue** → click **Mark Reviewed** → confirm decision → show the updated audit trail and decremented pending counter.
   - Click **Export Safety PDF** to download a real multi-table clinical prototype report, or **Copy Summary** for caregiver sharing.

5. **Unified Ecosystem Proof (Switch Profiles via Topbar or `Ctrl+K`) — 35 seconds**
   - Switch to **Rajesh Sharma (Father)** → check **`#/discharge-care`** (post-knee-replacement checklist) & **`#/chronic-care`** (90-day glucose/BP Chart.js trends).
   - Switch to **Vikram Nair** → show critical **Penicillin allergy alert** on *Augmentin 625 Duo*.
   - Switch to **Ananya Sharma** → show clean `0` sample alert state with responsible disclaimer.
   - Open **`#/emergency-profile`** → toggle a QR privacy switch and watch the offline QR code regenerate live.
