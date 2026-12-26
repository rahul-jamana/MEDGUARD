# MEDGUARD 360

> **One Patient. One Health Profile. Complete Healthcare Intelligence.**

An interactive, pure **HTML5, CSS3, and Vanilla JavaScript (ES6+)** healthcare technology prototype uniting medication safety, browser-side prescription OCR, duplicate active-ingredient detection, pharmacist review workflows, digital health passports, medicine scheduling, generic comparison, pharmacy discovery, lab tracking, chronic monitoring, hospital discharge recovery, and family care inside a single shared patient state.

---

## Key Capabilities

- **Zero Backend, Zero Build Step**: Opens straight in **VS Code Live Server** via `index.html`. No Node server, no database, no API keys, no React/Next.js/TypeScript/Tailwind, and zero `localStorage` / `sessionStorage`.
- **Unified In-Memory Ecosystem (`window.MedGuardState`)**: Every screen reads and updates the exact same patient profiles, prescriptions, medications, allergies, diagnostics, and pharmacist reviews.
- **Core Medicine Safety Differentiator**:
  - Multi-doctor **Duplicate Active Ingredient Detection** (e.g., *Crocin Advance 500* + *Dolo 650* → shared `Paracetamol`)
  - **Cumulative Scheduled Daily Active-Ingredient Dose Calculator** (`mg/day` load meter across prescriptions)
  - **Allergy Cross-Check** & deterministic **Sample Interaction Rules**
  - Separated **Pharmacist Review Queue** (Send, Mark Reviewed, Request Clarification, Dismiss with Reason + Audit Trail)
- **Browser-Side Prescription Scanner (Tesseract.js)**:
  - Drag & drop upload, mobile camera capture, 4 sample Rx presets, plus **1-click live Tesseract.js OCR test on a real PNG (`assets/sample-prescription-dolo-crocin.png`)**
  - Explicit uncertainty warnings on low-confidence handwriting (never invents missing dosages)
- **Real User-Benefiting Utilities**:
  - **Elderly Voice Schedule Readout** (`window.speechSynthesis` Web Speech API)
  - **Live Interactive Dose Reminder Chime** (Web Audio API + Take/Skip/Snooze dialog)
  - **Course Refill Countdowns & Generic Price Delta Awareness**
  - **`Ctrl + K` Global Command Palette** across all 15 modules, 5 patients, 24 medicines, and alerts
  - **Guided 5-Step Hackathon Pitch Tour** (`Pitch Tour` button)
  - **Downloadable PDFs** (`jsPDF` + `AutoTable`) & **Offline Emergency QR Codes** (`QRCode.js`)

---

## Project Folder Structure

```text
MEDGUARD-360/
├── index.html                                # Unified SPA entry point (Open with Live Server)
├── README.md                                 # Project overview & quickstart
├── assets/
│   ├── medguard-logo.svg                     # Brand vector mark
│   └── sample-prescription-dolo-crocin.png   # Printable PNG slip for real Tesseract OCR testing
├── css/
│   ├── design-system.css                     # Tokens, typography, cards, buttons, modals, charts
│   ├── layout.css                            # Sidebar, sticky topbar, mobile drawer, bottom nav, landing
│   └── modules.css                           # Module layouts, scanner sweep, emergency card, timeline
├── js/
│   ├── core/
│   │   ├── events.js                         # window.MedGuardEvents pub/sub bus
│   │   ├── notify.js                         # SweetAlert2 toasts/dialogs + Web Audio chime
│   │   ├── router.js                         # Hash SPA router (#/ through #/settings)
│   │   ├── shell.js                          # Persistent shell, scenario switcher & Pitch Tour
│   │   ├── state.js                          # window.MedGuardState (strictly in-memory)
│   │   ├── ui.js                             # Reusable UI helpers, Chart.js lifecycle, Ctrl+K palette
│   │   └── utils.js                          # Dates, INR currency, clipboard summary, escapeHtml
│   ├── data/                                 # Seeded Indian demo datasets (5 patients, 24 meds, etc.)
│   ├── services/                             # Safety engines, dose calculator, OCR, PDF, QR, Speech, Analytics
│   └── pages/                                # Landing page + all 15 connected modules
├── docs/
│   ├── ARCHITECTURE.md                       # Data flow, namespaces & clinical safety rules
│   ├── LIVE_DEMO_SCRIPT.md                   # 3-minute hackathon pitch & judge walkthrough
│   └── USE_CASES_CHECKLIST.md                # Real-world scenarios verified across all 15 modules
└── presentation/
    ├── MEDGUARD_360_Hackathon_Deck.pptx      # Final 12-slide 16:9 widescreen pitch presentation
    └── build_deck.py                         # Reproducible Python deck generator
```

---

## Quick Start (VS Code Live Server)

1. Open this folder in **Visual Studio Code**.
2. Right-click **`index.html`** → **Open with Live Server**.
3. Click **Start Guided Pitch Tour** on the landing page, or press **`Ctrl + K`** anywhere to jump to any module or patient.

---

## Safety & Prototype Disclosure

MEDGUARD 360 is a **hackathon software prototype** using fictional patient profiles, illustrative INR prices, sample Bengaluru pharmacy inventory, and deterministic sample interaction rules. **It is not clinically validated** and never prescribes, stops, substitutes, or modifies medications autonomously. All clinical decisions require verification by a licensed doctor or registered pharmacist.
