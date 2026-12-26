"""
MEDGUARD 360 — Hackathon Pitch Deck Builder (12-Slide 16:9 Widescreen PPTX)
Generates presentation/MEDGUARD_360_Hackathon_Deck.pptx using exact brand palette.
"""
import os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

# Brand Colors
NAVY = RGBColor(0x14, 0x24, 0x3A)
BLUE = RGBColor(0x14, 0x63, 0xD9)
BLUE_SOFT = RGBColor(0xEB, 0xF2, 0xFC)
TEAL = RGBColor(0x0E, 0xAA, 0xA0)
TEAL_SOFT = RGBColor(0xE7, 0xF7, 0xF6)
BG = RGBColor(0xF5, 0xF8, 0xFC)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
MUTED = RGBColor(0x64, 0x74, 0x8B)
SLATE = RGBColor(0x33, 0x41, 0x55)
BORDER = RGBColor(0xCB, 0xD5, 0xE1)
RED = RGBColor(0xDC, 0x46, 0x55)
RED_SOFT = RGBColor(0xFC, 0xEB, 0xED)
AMBER = RGBColor(0xE9, 0xA2, 0x3B)
AMBER_SOFT = RGBColor(0xFD, 0xF4, 0xE6)
GREEN = RGBColor(0x16, 0xA3, 0x6A)
GREEN_SOFT = RGBColor(0xE8, 0xF7, 0xF0)

FONT = "Calibri"


def set_bg(slide, color):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_rect(slide, x, y, w, h, fill_color, border_color=None, rounded=False, border_pt=1):
    shape_type = MSO_SHAPE.ROUNDED_RECTANGLE if rounded else MSO_SHAPE.RECTANGLE
    sh = slide.shapes.add_shape(shape_type, Inches(x), Inches(y), Inches(w), Inches(h))
    if rounded and hasattr(sh, "adjustments") and len(sh.adjustments) > 0:
        sh.adjustments[0] = 0.06
    sh.fill.solid()
    sh.fill.fore_color.rgb = fill_color
    if border_color:
        sh.line.color.rgb = border_color
        sh.line.width = Pt(border_pt)
    else:
        sh.line.fill.background()
    return sh


def add_text(slide, x, y, w, h, text, size=14, color=NAVY, bold=False, align=PP_ALIGN.LEFT, valign=MSO_ANCHOR.TOP):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = valign
    tf.margin_left = Inches(0.04)
    tf.margin_right = Inches(0.04)
    tf.margin_top = Inches(0.02)
    tf.margin_bottom = Inches(0.02)
    p = tf.paragraphs[0]
    p.alignment = align
    run = p.add_run()
    run.text = text
    run.font.name = FONT
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.color.rgb = color
    return tb


def add_bullets(slide, x, y, w, h, items, size=13, color=SLATE, space_after=6):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.04)
    tf.margin_right = Inches(0.04)
    tf.margin_top = Inches(0.02)
    tf.margin_bottom = Inches(0.02)
    for idx, line in enumerate(items):
        p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
        p.space_after = Pt(space_after)
        run = p.add_run()
        run.text = f"•  {line}"
        run.font.name = FONT
        run.font.size = Pt(size)
        run.font.color.rgb = color
    return tb


def add_slide_chrome(slide, tag, title, subtitle, page_num):
    set_bg(slide, BG)
    # Top accent bar
    add_rect(slide, 0, 0, 13.333, 0.08, BLUE)
    # Tag pill
    pill = add_rect(slide, 0.6, 0.34, 2.3, 0.32, TEAL_SOFT, TEAL, rounded=True, border_pt=0.75)
    add_text(slide, 0.65, 0.36, 2.2, 0.28, tag.upper(), size=10, color=TEAL, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)
    # Title & subtitle
    add_text(slide, 0.6, 0.72, 11.8, 0.52, title, size=26, color=NAVY, bold=True)
    add_text(slide, 0.6, 1.22, 12.0, 0.36, subtitle, size=13, color=MUTED)
    # Footer
    add_rect(slide, 0.6, 7.05, 12.133, 0.015, BORDER)
    add_text(slide, 0.6, 7.12, 9.5, 0.28, "MEDGUARD 360  •  Hackathon Prototype (Seeded Demo Data — Not Clinically Validated)", size=9.5, color=MUTED)
    add_text(slide, 11.5, 7.12, 1.233, 0.28, f"{page_num} / 12", size=9.5, color=MUTED, bold=True, align=PP_ALIGN.RIGHT)


def make_chart_png(out_path):
    fig, ax = plt.subplots(figsize=(5.6, 3.3), dpi=180)
    labels = ["Adherence\n(Mean %)", "Lab Review\nRate (%)", "Paracetamol\nDaily Load (%)", "Checklist\nDone (%)"]
    values = [91, 50, 70, 43]
    colors = ["#16A36A", "#1463D9", "#DC4655", "#0EAAA0"]
    bars = ax.bar(labels, values, color=colors, width=0.52, zorder=3)
    ax.set_ylim(0, 112)
    ax.grid(axis="y", linestyle="--", alpha=0.4, zorder=0)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.spines["left"].set_color("#CBD5E1")
    ax.spines["bottom"].set_color("#CBD5E1")
    ax.tick_params(colors="#334155", labelsize=9.5)
    for b, val in zip(bars, values):
        ax.text(b.get_x() + b.get_width() / 2, val + 3, f"{val}%", ha="center", va="bottom", fontsize=10, fontweight="bold", color="#14243A")
    ax.set_title("Live Seeded Ecosystem Telemetry (Demo Data)", fontsize=11, fontweight="bold", color="#14243A", pad=10)
    plt.tight_layout()
    plt.savefig(out_path, transparent=False, facecolor="#FFFFFF")
    plt.close(fig)


def build():
    os.makedirs("presentation", exist_ok=True)
    chart_path = os.path.join("presentation", "_chart_preview.png")
    make_chart_png(chart_path)

    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank = prs.slide_layouts[6]

    # --- SLIDE 1: TITLE ---
    s1 = prs.slides.add_slide(blank)
    set_bg(s1, NAVY)
    add_rect(s1, 0, 0, 0.22, 7.5, BLUE)
    add_rect(s1, 0.22, 0, 0.08, 7.5, TEAL)
    add_rect(s1, 0.85, 0.9, 3.2, 0.38, RGBColor(0x1E, 0x35, 0x54), TEAL, rounded=True, border_pt=1)
    add_text(s1, 0.9, 0.94, 3.1, 0.3, "HACKATHON PROTOTYPE DECK", size=11, color=RGBColor(0x7C, 0xE8, 0xE0), bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)
    add_text(s1, 0.85, 1.55, 8.2, 0.95, "MEDGUARD 360", size=48, color=WHITE, bold=True)
    add_text(s1, 0.85, 2.52, 8.4, 0.72, "One Patient. One Health Profile.\nComplete Healthcare Intelligence.", size=24, color=RGBColor(0x93, 0xC5, 0xFD), bold=True)
    add_text(s1, 0.85, 3.55, 7.8, 0.9, "Unifying prescription OCR scanning, duplicate active-ingredient detection, pharmacist review workflows, health passports, family care, and chronic tracking into one connected platform.", size=14.5, color=RGBColor(0xCB, 0xD5, 0xE1))

    # Feature preview panel on right
    add_rect(s1, 8.9, 1.2, 3.85, 5.05, RGBColor(0x1B, 0x30, 0x4D), RGBColor(0x2F, 0x4B, 0x70), rounded=True, border_pt=1.2)
    add_text(s1, 9.15, 1.45, 3.35, 0.35, "LIVE PROTOTYPE HIGHLIGHTS", size=11, color=RGBColor(0x7C, 0xE8, 0xE0), bold=True)
    highlights = [
        ("15 Modules", "100% unified shared state"),
        ("Zero Backend", "Runs offline on Live Server"),
        ("OCR + Safety", "Tesseract.js + Duplicate engine"),
        ("Real Exports", "jsPDF reports & offline QR"),
        ("Indian Context", "Crocin, Dolo, Telma, INR demo"),
    ]
    for i, (k, v) in enumerate(highlights):
        yy = 1.98 + i * 0.82
        add_rect(s1, 9.15, yy, 3.35, 0.68, RGBColor(0x22, 0x3B, 0x5E), rounded=True)
        add_text(s1, 9.3, yy + 0.08, 3.05, 0.25, k, size=13, color=WHITE, bold=True)
        add_text(s1, 9.3, yy + 0.34, 3.05, 0.25, v, size=11, color=RGBColor(0xCB, 0xD5, 0xE1))

    add_text(s1, 0.85, 6.55, 11.5, 0.35, "Pure HTML5 + CSS3 + Vanilla JavaScript (ES6+)  •  Seeded Demo Data  •  Decision-Support Prototype", size=11.5, color=RGBColor(0x94, 0xA3, 0xB8))

    # --- SLIDE 2: PROBLEM ---
    s2 = prs.slides.add_slide(blank)
    add_slide_chrome(s2, "01 • The Problem", "Why Outpatient Healthcare & Medicine Safety Breaks Today", "Patients visit multiple clinics — yet no single screen checks what their combined prescriptions actually contain.", 2)
    probs = [
        ("1. Multi-Doctor Prescriptions Never Talk", RED, RED_SOFT, [
            "A fever clinic prescribes Crocin 500 mg (Paracetamol).",
            "Two days later, an ortho clinic prescribes Dolo 650 mg (also Paracetamol).",
            "Different brand names hide identical active ingredients from busy patients.",
        ]),
        ("2. Disconnected Records & Paper Slips", BLUE, BLUE_SOFT, [
            "Lab reports, hospital discharge summaries, and prescriptions sit in separate folders.",
            "During emergencies or follow-ups, families scramble to recall allergies and current doses.",
            "Elderly patients juggle 4–6 tablets daily with zero unified schedule or voice aid.",
        ]),
        ("3. No Pharmacist Reconciliation Loop", AMBER, AMBER_SOFT, [
            "Generic comparisons are disconnected from prescribed strength and duration.",
            "Patients stop or swap medicines blindly without pharmacist verification.",
            "No structured audit trail connects automated safety flags to human clinical sign-off.",
        ]),
    ]
    for i, (heading, col, soft, bullets) in enumerate(probs):
        xx = 0.6 + i * 4.15
        add_rect(s2, xx, 1.85, 3.85, 4.75, WHITE, BORDER, rounded=True)
        add_rect(s2, xx, 1.85, 3.85, 0.1, col)
        add_rect(s2, xx + 0.24, 2.15, 3.37, 0.48, soft, rounded=True)
        add_text(s2, xx + 0.34, 2.22, 3.17, 0.36, heading, size=13, color=col, bold=True, valign=MSO_ANCHOR.MIDDLE)
        add_bullets(s2, xx + 0.24, 2.82, 3.37, 3.55, bullets, size=13, color=SLATE, space_after=12)

    # --- SLIDE 3: SOLUTION ---
    s3 = prs.slides.add_slide(blank)
    add_slide_chrome(s3, "02 • Our Solution", "One Patient. One Health Profile. Complete Healthcare Intelligence.", "All 15 clinical, pharmacy, lab, and family modules operate live over one unified patient state.", 3)
    # Central Hub
    add_rect(s3, 4.35, 2.25, 4.63, 2.05, BLUE, None, rounded=True)
    add_text(s3, 4.55, 2.48, 4.23, 0.45, "UNIFIED PATIENT HEALTH PROFILE", size=14, color=RGBColor(0xBF, 0xDB, 0xFE), bold=True, align=PP_ALIGN.CENTER)
    add_text(s3, 4.55, 2.95, 4.23, 0.55, "window.MedGuardState", size=22, color=WHITE, bold=True, align=PP_ALIGN.CENTER)
    add_text(s3, 4.55, 3.52, 4.23, 0.6, "Demographics • Allergies • Multi-Doctor Rx\nActive Ingredients • Labs • Vitals • Caregivers", size=11.5, color=WHITE, align=PP_ALIGN.CENTER)

    spokes = [
        (0.6, 1.95, "Prescription Scanner + OCR", "Tesseract.js + manual verification", TEAL),
        (0.6, 3.35, "Medicine Guardian", "Duplicate & cumulative mg/day checks", RED),
        (0.6, 4.75, "Pharmacist Review Queue", "Approve, clarify or dismiss audit trail", BLUE),
        (9.35, 1.95, "Health Passport & QR", "Lifetime timeline + offline emergency QR", TEAL),
        (9.35, 3.35, "Schedule & Voice Readout", "Daily slots, Web Speech TTS, refills", GREEN),
        (9.35, 4.75, "Labs, Chronic & Discharge", "90-day Chart.js trends & TKR checklist", BLUE),
    ]
    for sx, sy, stitle, ssub, scol in spokes:
        add_rect(s3, sx, sy, 3.35, 1.08, WHITE, scol, rounded=True, border_pt=1.2)
        add_text(s3, sx + 0.16, sy + 0.16, 3.03, 0.34, stitle, size=13.5, color=NAVY, bold=True)
        add_text(s3, sx + 0.16, sy + 0.52, 3.03, 0.42, ssub, size=11.5, color=MUTED)

    add_rect(s3, 4.35, 4.65, 4.63, 1.38, WHITE, TEAL, rounded=True, border_pt=1.2)
    add_text(s3, 4.55, 4.82, 4.23, 0.32, "INSTANT CROSS-MODULE PROPAGATION", size=12, color=TEAL, bold=True, align=PP_ALIGN.CENTER)
    add_text(s3, 4.55, 5.18, 4.23, 0.7, "Switch patient or scan a new prescription once — Dashboard KPIs, Safety Warnings, Schedule, Generics, Analytics & PDFs update immediately.", size=11.5, color=SLATE, align=PP_ALIGN.CENTER)

    # --- SLIDE 4: CORE DIFFERENTIATOR ---
    s4 = prs.slides.add_slide(blank)
    add_slide_chrome(s4, "03 • Core Differentiator", "Medicine Guardian: Duplicate Ingredients & Cumulative Daily Load", "Catches hidden brand overlaps across doctors without making unsafe autonomous clinical claims.", 4)
    add_rect(s4, 0.6, 1.85, 5.8, 1.7, WHITE, BORDER, rounded=True)
    add_text(s4, 0.82, 2.02, 5.3, 0.3, "PRESCRIPTION 1 • DR. ARVIND MEHTA", size=10.5, color=MUTED, bold=True)
    add_text(s4, 0.82, 2.34, 5.3, 0.4, "Crocin Advance 500  (1-1-1 TID)", size=17, color=NAVY, bold=True)
    add_text(s4, 0.82, 2.82, 5.3, 0.35, "Active Ingredient: Paracetamol 500 mg  →  1,500 mg/day", size=13, color=TEAL, bold=True)

    add_rect(s4, 6.9, 1.85, 5.8, 1.7, WHITE, BORDER, rounded=True)
    add_text(s4, 7.12, 2.02, 5.3, 0.3, "PRESCRIPTION 2 • DR. KAVITA RAO", size=10.5, color=MUTED, bold=True)
    add_text(s4, 7.12, 2.34, 5.3, 0.4, "Dolo 650  (1-0-1 BID)", size=17, color=NAVY, bold=True)
    add_text(s4, 7.12, 2.82, 5.3, 0.35, "Active Ingredient: Paracetamol 650 mg  →  1,300 mg/day", size=13, color=TEAL, bold=True)

    add_rect(s4, 0.6, 3.82, 12.1, 2.85, RED_SOFT, RED, rounded=True, border_pt=1.5)
    add_text(s4, 0.88, 4.02, 11.5, 0.42, "WARNING: DUPLICATE ACTIVE INGREDIENT — PARACETAMOL", size=18, color=RED, bold=True)
    add_text(s4, 0.88, 4.48, 11.5, 0.38, "“Two different medicine brands contain Paracetamol.”   |   Cumulative Scheduled Load: 2,800 mg/day (70% of 4,000 mg demo ref)", size=13.5, color=NAVY, bold=True)
    add_bullets(s4, 0.88, 4.98, 11.4, 1.5, [
        "Explains why professional assessment is required (strength differences, SOS doses, hepatic context).",
        "Human-in-the-loop Pharmacist Review Queue: Send for Review → Mark Reviewed / Request Clarification / Dismiss with Reason.",
        "Exports a consolidated downloadable PDF Safety Report with complete medication list & review audit trail.",
    ], size=13, color=SLATE, space_after=8)

    # --- SLIDE 5: WINNING USER JOURNEY ---
    s5 = prs.slides.add_slide(blank)
    add_slide_chrome(s5, "04 • Live Demo Flow", "End-to-End Prescription-to-Safety-Report Journey", "The exact 5-step interactive workflow judges experience live inside the browser without page reloads.", 5)
    steps = [
        ("STEP 1", "Open Dashboard & Scan Rx 1", "Select Aarav Sharma, open Prescription Scanner, load Dr. Mehta's Crocin 500 slip or test real PNG OCR."),
        ("STEP 2", "Edit, Confirm & Add Rx 2", "Review extracted confidence, confirm or correct rows, and upload Dr. Rao's Dolo 650 prescription."),
        ("STEP 3", "Duplicate & Load Flagged", "Safety engine flags shared Paracetamol across prescriptions + 2,800 mg/day cumulative load."),
        ("STEP 4", "Pharmacist Reviews Alert", "B.Pharm reviewer inspects audit trail, approves or requests clarification with documented note."),
        ("STEP 5", "Live Update & PDF Export", "Dashboard KPIs decrement in real time; download consolidated Safety Report PDF or share summary."),
    ]
    for i, (st, ttl, desc) in enumerate(steps):
        xx = 0.6 + i * 2.46
        add_rect(s5, xx, 2.0, 2.28, 3.85, WHITE, BLUE if i == 2 else BORDER, rounded=True, border_pt=1.5 if i == 2 else 1)
        add_rect(s5, xx + 0.18, 2.2, 1.1, 0.32, BLUE if i % 2 == 0 else TEAL, rounded=True)
        add_text(s5, xx + 0.2, 2.22, 1.06, 0.28, st, size=10.5, color=WHITE, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)
        add_text(s5, xx + 0.18, 2.7, 1.92, 0.72, ttl, size=14.5, color=NAVY, bold=True)
        add_text(s5, xx + 0.18, 3.48, 1.92, 2.1, desc, size=12, color=SLATE)

    add_rect(s5, 0.6, 6.1, 12.1, 0.62, TEAL_SOFT, TEAL, rounded=True)
    add_text(s5, 0.85, 6.2, 11.6, 0.42, "Built-In Pitch Tour + 7-Scenario Switcher: Presenters can jump directly to Duplicate, Interaction, Allergy (Penicillin), Clean Profile, or Pending Review states.", size=12.5, color=NAVY, bold=True, valign=MSO_ANCHOR.MIDDLE)

    # --- SLIDE 6: 15 CONNECTED MODULES ---
    s6 = prs.slides.add_slide(blank)
    add_slide_chrome(s6, "05 • Ecosystem", "15 Connected Healthcare Modules Sharing One Unified Profile", "Zero disconnected screens — every module reads and mutates the exact same patient, medication, and review state.", 6)
    groups = [
        ("Core Medicine Safety", BLUE, ["1. Overview Dashboard (Live KPIs)", "2. Medicine Guardian (Duplicates & Queue)", "3. Prescription Scanner (Tesseract OCR)", "4. Drug Interaction Checker (Ad-Hoc)"]),
        ("Records & Adherence", TEAL, ["5. My Health Passport (Timeline + PDF)", "6. Medicine Schedule (Daily/Wk/Mo)", "7. Generic Medicine Finder (INR Peers)"]),
        ("Connected Care Network", GREEN, ["8. Pharmacy Network (Patient & Partner)", "9. Diagnostic & Lab Connect (10 Panels)", "10. ChronicCare (7/30/90d Vitals)", "11. Hospital & Discharge Care (TKR)"]),
        ("Family, Emergency & System", NAVY, ["12. Family Healthcare (5 Profiles + RBAC)", "13. Emergency Health Profile (Offline QR)", "14. Healthcare Analytics (Chart.js)", "15. Settings (A11y + Demo Reset)"]),
    ]
    for i, (gtitle, gcol, glist) in enumerate(groups):
        col_idx = i % 2
        row_idx = i // 2
        xx = 0.6 + col_idx * 6.2
        yy = 1.85 + row_idx * 2.55
        add_rect(s6, xx, yy, 5.9, 2.32, WHITE, BORDER, rounded=True)
        add_rect(s6, xx, yy, 5.9, 0.46, gcol)
        add_text(s6, xx + 0.2, yy + 0.08, 5.5, 0.3, gtitle, size=14, color=WHITE, bold=True)
        add_bullets(s6, xx + 0.2, yy + 0.62, 5.5, 1.55, glist, size=12.5, color=SLATE, space_after=6)

    # --- SLIDE 7: REAL USER-BENEFITING FEATURES ---
    s7 = prs.slides.add_slide(blank)
    add_slide_chrome(s7, "06 • Real User Value", "Practical Features Built for Real Patients, Seniors & Caregivers", "Goes beyond static UI cards with genuinely helpful browser-native capabilities.", 7)
    feats = [
        ("Cumulative Daily Dose Calculator", "Sums total scheduled mg/day per active ingredient across prescriptions (e.g. 2,800 mg/day Paracetamol).", RED),
        ("Elderly Voice Schedule Readout", "Uses browser Web Speech API to read Morning/Afternoon/Evening/Night medicines & food notes aloud.", TEAL),
        ("Real PNG OCR + Uncertainty Guard", "Tesseract.js reads real uploaded PNG prescriptions and flags blurry handwriting instead of inventing doses.", BLUE),
        ("Refill Countdown & Generic Delta", "Flags courses ending within 3 days and shows verified lower-cost generic peers in INR (pharmacist required).", GREEN),
        ("Offline Emergency QR & Privacy", "Generates real scannable QR cards locally via QRCode.js with instant visibility toggles & A5 PDF card.", AMBER),
        ("Ctrl+K Command Palette & Share", "Jump across all 15 modules or copy a formatted reconciled caregiver summary in one click.", NAVY),
    ]
    for i, (ft, fd, fc) in enumerate(feats):
        c = i % 3
        r = i // 3
        xx = 0.6 + c * 4.15
        yy = 1.9 + r * 2.45
        add_rect(s7, xx, yy, 3.85, 2.2, WHITE, BORDER, rounded=True)
        add_rect(s7, xx + 0.22, yy + 0.22, 0.14, 0.36, fc, rounded=True)
        add_text(s7, xx + 0.48, yy + 0.2, 3.15, 0.4, ft, size=14, color=NAVY, bold=True)
        add_text(s7, xx + 0.22, yy + 0.72, 3.4, 1.3, fd, size=12.5, color=SLATE)

    # --- SLIDE 8: ARCHITECTURE ---
    s8 = prs.slides.add_slide(blank)
    add_slide_chrome(s8, "07 • Technical Architecture", "Zero-Build Pure HTML5, CSS3 & Vanilla ES6+ JavaScript", "Runs straight from VS Code Live Server — fast, portable, zero framework lock-in, zero backend dependency.", 8)
    layers = [
        ("PRESENTATION LAYER (index.html + css/)", "Design System CSS3 Tokens • Collapsible Sidebar • Mobile Drawer & Bottom Bar • Accessible Contrasts", BLUE_SOFT, BLUE),
        ("ROUTING & REACTIVE STATE (js/core/)", "Hash SPA Router (#/ → #/settings) • window.MedGuardState (In-Memory Only) • window.MedGuardEvents Pub/Sub", WHITE, TEAL),
        ("DETERMINISTIC ENGINES & SERVICES (js/services/)", "Medicine Matcher • Duplicate Detector • Interaction & Allergy Engine • Dose Calculator • Analytics • Speech TTS", WHITE, NAVY),
        ("CLIENT-SIDE LIBRARIES (CDN)", "Chart.js 4.4 • Tesseract.js 5.1 (WASM OCR) • jsPDF + AutoTable • QRCode.js • SweetAlert2 • Lucide Icons", TEAL_SOFT, TEAL),
    ]
    for i, (lt, ld, lbg, lcol) in enumerate(layers):
        yy = 1.88 + i * 1.24
        add_rect(s8, 0.6, yy, 12.1, 1.04, lbg, lcol, rounded=True, border_pt=1.2)
        add_text(s8, 0.85, yy + 0.14, 11.6, 0.32, lt, size=13, color=lcol, bold=True)
        add_text(s8, 0.85, yy + 0.5, 11.6, 0.42, ld, size=12.5, color=SLATE)

    # --- SLIDE 9: CLINICAL SAFETY & RESPONSIBLE DESIGN ---
    s9 = prs.slides.add_slide(blank)
    add_slide_chrome(s9, "08 • Safety Boundaries", "Responsible Healthcare Decision-Support Safeguards", "Protecting clinical credibility by clearly separating software assistance from medical authority.", 9)
    add_rect(s9, 0.6, 1.9, 5.85, 4.7, GREEN_SOFT, GREEN, rounded=True, border_pt=1.2)
    add_text(s9, 0.85, 2.12, 5.35, 0.38, "WHAT MEDGUARD 360 DOES", size=15, color=GREEN, bold=True)
    add_bullets(s9, 0.85, 2.65, 5.35, 3.7, [
        "Consolidates prescriptions from multiple doctors into one view.",
        "Surfaces duplicate active ingredients and cumulative scheduled mg/day.",
        "Cross-checks known patient allergies against active ingredients.",
        "Separates automated checks from human Pharmacist Review queue.",
        "Warns clearly when OCR handwriting confidence is low.",
        "Displays verified equivalent options for pharmacist consultation.",
    ], size=13, color=NAVY, space_after=10)

    add_rect(s9, 6.88, 1.9, 5.85, 4.7, RED_SOFT, RED, rounded=True, border_pt=1.2)
    add_text(s9, 7.13, 2.12, 5.35, 0.38, "WHAT MEDGUARD 360 NEVER DOES", size=15, color=RED, bold=True)
    add_bullets(s9, 7.13, 2.65, 5.35, 3.7, [
        "Never prescribes, stops, or modifies medicine dosages.",
        "Never automatically substitutes branded medicines for generics.",
        "Never claims simulated demo rules are clinically validated.",
        "Never states that 'no alert found' guarantees safety.",
        "Never silently invents missing dosages from blurry Rx scans.",
        "Never generates medical diagnoses from sample lab reports.",
    ], size=13, color=NAVY, space_after=10)

    # --- SLIDE 10: SEEDED DATASET & VERIFIED USE CASES ---
    s10 = prs.slides.add_slide(blank)
    add_slide_chrome(s10, "09 • Seeded Use Cases", "5 Realistic Patient Profiles & Verified Clinical Scenarios", "Every metric and Chart.js graph is calculated dynamically from the shared Indian demo dataset.", 10)
    cases = [
        "Aarav Sharma (Self): Crocin 500 + Dolo 650 → Duplicate Paracetamol (2,800 mg/day) + incomplete handwritten item",
        "Rajesh Sharma (Father): Post-TKR discharge → Ecosprin 75 + Combiflam interaction + GI sensitivity + recovery checklist",
        "Sunita Sharma (Mother): Thyronorm 50 + Shelcal 500 → 7-hour timing separation verified & marked reviewed",
        "Ananya Sharma (Child): Single Okacet syrup → Clean 0-alert state + documented severe peanut allergy",
        "Vikram Nair (Sibling): Augmentin 625 vs severe Penicillin allergy → Critical allergy hold alert",
    ]
    add_rect(s10, 0.6, 1.88, 6.3, 4.85, WHITE, BORDER, rounded=True)
    add_text(s10, 0.85, 2.08, 5.8, 0.35, "Deterministic Demo Cases Tested Across Ecosystem", size=14, color=NAVY, bold=True)
    add_bullets(s10, 0.85, 2.55, 5.8, 3.9, cases, size=12.2, color=SLATE, space_after=11)

    add_rect(s10, 7.15, 1.88, 5.58, 4.85, WHITE, BORDER, rounded=True)
    s10.shapes.add_picture(chart_path, Inches(7.28), Inches(2.05), width=Inches(5.32))
    add_text(s10, 7.35, 5.55, 5.15, 1.0, "Seeded Data: 5 Patients • 4 Doctors • 5 Pharmacies • 24 Medicines • 10 Prescriptions • 16 Medication Records • 8 Rules • 10 Labs • 225 Daily Vitals • 10 Reviews", size=11.5, color=MUTED)

    # --- SLIDE 11: IMPACT & ROADMAP ---
    s11 = prs.slides.add_slide(blank)
    add_slide_chrome(s11, "10 • Impact & Roadmap", "Path from Hackathon Prototype to Production Clinical SaaS", "Designed for Indian families, neighbourhood pharmacies, and outpatient clinics.", 11)
    phases = [
        ("Phase 1 • Hackathon Now", BLUE, [
            "Pure HTML5/CSS3/JS static web app.",
            "15 connected modules over unified in-memory state.",
            "Local Tesseract.js OCR, jsPDF reports & offline QR.",
            "Voice schedule readout & cumulative load awareness.",
        ]),
        ("Phase 2 • Clinical Validation", TEAL, [
            "Integrate licensed pharmacological database (DDI/CDSCO).",
            "Pharmacist portal with verified e-sign & tele-consult API.",
            "Encrypted cloud health vault with ABHA / ABDM consent.",
            "Vernacular multilingual UI (Hindi, Tamil, Marathi, Kannada).",
        ]),
        ("Phase 3 • Ecosystem Scale", NAVY, [
            "B2B2C pharmacy network inventory & refill automation.",
            "Hospital discharge care coordination SaaS subscriptions.",
            "NABL lab auto-ingestion & longitudinal chronic insights.",
            "Caregiver mobile companion with smart push reminders.",
        ]),
    ]
    for i, (pt, pc, pb) in enumerate(phases):
        xx = 0.6 + i * 4.15
        add_rect(s11, xx, 1.9, 3.85, 4.7, WHITE, pc, rounded=True, border_pt=1.3)
        add_rect(s11, xx, 1.9, 3.85, 0.52, pc)
        add_text(s11, xx + 0.2, 1.98, 3.45, 0.36, pt, size=14, color=WHITE, bold=True)
        add_bullets(s11, xx + 0.22, 2.65, 3.4, 3.7, pb, size=12.8, color=SLATE, space_after=12)

    # --- SLIDE 12: CLOSING / LIVE DEMO ---
    s12 = prs.slides.add_slide(blank)
    set_bg(s12, NAVY)
    add_rect(s12, 0, 0, 13.333, 0.1, TEAL)
    add_text(s12, 0.85, 1.15, 11.6, 0.45, "THANK YOU  •  READY FOR LIVE DEMO", size=13, color=RGBColor(0x7C, 0xE8, 0xE0), bold=True)
    add_text(s12, 0.85, 1.7, 11.6, 0.9, "MEDGUARD 360", size=44, color=WHITE, bold=True)
    add_text(s12, 0.85, 2.6, 10.5, 0.55, "One Patient. One Health Profile. Complete Healthcare Intelligence.", size=20, color=RGBColor(0x93, 0xC5, 0xFD), bold=True)

    add_rect(s12, 0.85, 3.55, 11.6, 2.15, RGBColor(0x1B, 0x30, 0x4D), RGBColor(0x2F, 0x4B, 0x70), rounded=True, border_pt=1.2)
    add_text(s12, 1.15, 3.78, 11.0, 0.35, "HOW TO LAUNCH & TEST IN 10 SECONDS", size=13, color=RGBColor(0x7C, 0xE8, 0xE0), bold=True)
    add_bullets(s12, 1.15, 4.2, 11.0, 1.35, [
        "Open project folder in VS Code → Right-click index.html → Open with Live Server.",
        "Click “Start Guided Pitch Tour” on the landing page (or “Pitch Tour” / Ctrl+K in the topbar).",
        "Test real browser OCR via “Run Live Tesseract OCR on Sample PNG” and export a downloadable Safety Report PDF.",
    ], size=13.5, color=WHITE, space_after=8)

    add_text(s12, 0.85, 6.4, 11.6, 0.45, "Disclaimer: MEDGUARD 360 is a software prototype built with fictional demonstration data and simulated rules. Not clinically validated for real patient care.", size=11, color=RGBColor(0x94, 0xA3, 0xB8))

    out_pptx = os.path.join("presentation", "MEDGUARD_360_Hackathon_Deck.pptx")
    prs.save(out_pptx)
    if os.path.exists(chart_path):
        os.remove(chart_path)
    print(f"Successfully created {out_pptx} with {len(prs.slides)} slides.")


if __name__ == "__main__":
    build()
