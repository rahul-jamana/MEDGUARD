/**
 * MEDGUARD 360 — Shared Utilities & Display Metadata (Vanilla ES6+)
 */
(function (global) {
  "use strict";

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getTodayIso() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function isoDaysAgo(days) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function isoDaysFromNow(days) {
    return isoDaysAgo(-days);
  }

  function parseIsoDate(iso) {
    if (!iso) return null;
    const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  function formatShortDate(iso) {
    const d = parseIsoDate(iso);
    if (!d) return iso || "—";
    return `${String(d.getDate()).padStart(2, "0")} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  }

  function formatDayMonth(iso) {
    const d = parseIsoDate(iso);
    if (!d) return (iso || "").slice(5);
    return `${String(d.getDate()).padStart(2, "0")} ${MONTHS[d.getMonth()]}`;
  }

  function formatWeekdayDay(iso) {
    const d = parseIsoDate(iso);
    if (!d) return iso || "";
    return `${DAYS[d.getDay()]} ${String(d.getDate()).padStart(2, "0")}`;
  }

  function formatDateTime(iso) {
    const d = parseIsoDate(iso);
    if (!d) return iso || "—";
    let h = d.getHours();
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    const min = String(d.getMinutes()).padStart(2, "0");
    return `${String(d.getDate()).padStart(2, "0")} ${MONTHS[d.getMonth()]}, ${String(h).padStart(2, "0")}:${min} ${ampm}`;
  }

  function formatMonthYear(dateObj) {
    const d = dateObj || new Date();
    return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  }

  function formatInr(amount) {
    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: amount < 10 ? 2 : 0,
      }).format(amount);
    } catch {
      return `₹${Number(amount || 0).toFixed(amount < 10 ? 2 : 0)}`;
    }
  }

  function normalizeText(value) {
    return String(value ?? "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function deepClone(obj) {
    if (typeof structuredClone === "function") return structuredClone(obj);
    return JSON.parse(JSON.stringify(obj));
  }

  function uid(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  async function copyToClipboard(text) {
    try {
      if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(String(text));
        return true;
      }
    } catch { /* fallback below */ }
    try {
      const ta = document.createElement("textarea");
      ta.value = String(text);
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return Boolean(ok);
    } catch {
      return false;
    }
  }

  function formatCaregiverSummaryText(patient, medications, alerts) {
    const meds = medications.filter((m) => m.patientId === patient.id && (m.status === "active" || m.status === "pending_review"));
    const unresolved = alerts.filter((a) => a.reviewStatus !== "reviewed" && a.reviewStatus !== "dismissed");
    const lines = [
      `MEDGUARD 360 — Reconciled Caregiver Summary (DEMO)`,
      `Patient: ${patient.fullName} (${patient.age}Y/${patient.gender[0]}, Blood Group ${patient.bloodGroup})`,
      `Allergies: ${patient.allergies.length ? patient.allergies.map((a) => a.substance).join(", ") : "None recorded"}`,
      ``,
      `Active / Pending Medications (${meds.length}):`,
      ...meds.map((m, i) => `${i + 1}. ${m.brandName} [${m.genericName} ${m.strengthLabel}] — ${m.frequencyLabel} (${m.prescribingDoctorName}) [${m.status}]`),
      ``,
      `Active Safety Flags (${unresolved.length}):`,
      ...(unresolved.length ? unresolved.map((a) => `- ${a.title}: ${a.summary}`) : ["- None in sample dataset"]),
      ``,
      `Note: Demo prototype data — verify clinically with a licensed pharmacist or doctor.`,
    ];
    return lines.join("\n");
  }

  const SLOT_META = {
    morning: { label: "Morning", window: "6:00 – 11:00 AM", defaultTime: "08:00 AM" },
    afternoon: { label: "Afternoon", window: "12:00 – 4:00 PM", defaultTime: "01:30 PM" },
    evening: { label: "Evening", window: "5:00 – 8:00 PM", defaultTime: "06:30 PM" },
    night: { label: "Night", window: "8:30 – 11:00 PM", defaultTime: "09:30 PM" },
  };

  const SEVERITY_META = {
    critical: { label: "Critical", badgeVariant: "danger", dotColor: "#DC4655", rank: 4 },
    high: { label: "High Priority", badgeVariant: "danger", dotColor: "#DC4655", rank: 3 },
    moderate: { label: "Moderate", badgeVariant: "warning", dotColor: "#E9A23B", rank: 2 },
    low: { label: "Low", badgeVariant: "blue", dotColor: "#1463D9", rank: 1 },
    info: { label: "Incomplete Info", badgeVariant: "neutral", dotColor: "#64748B", rank: 0 },
  };

  const REVIEW_STATUS_META = {
    pending: { label: "Pending Review", badgeVariant: "warning" },
    in_review: { label: "In Review", badgeVariant: "blue" },
    reviewed: { label: "Reviewed", badgeVariant: "success" },
    clarification_requested: { label: "Clarification Requested", badgeVariant: "purple" },
    dismissed: { label: "Dismissed", badgeVariant: "neutral" },
  };

  global.MedGuardUtils = {
    escapeHtml,
    getTodayIso,
    isoDaysAgo,
    isoDaysFromNow,
    parseIsoDate,
    formatShortDate,
    formatDayMonth,
    formatWeekdayDay,
    formatDateTime,
    formatMonthYear,
    formatInr,
    normalizeText,
    deepClone,
    uid,
    copyToClipboard,
    formatCaregiverSummaryText,
    SLOT_META,
    SEVERITY_META,
    REVIEW_STATUS_META,
    MONTHS,
    DAYS,
  };
})(window);
