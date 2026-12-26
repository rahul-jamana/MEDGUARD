/**
 * MEDGUARD 360 — Elderly Accessibility Voice Readout (Browser Web Speech API)
 */
(function (global) {
  "use strict";

  const { SLOT_META } = global.MedGuardUtils;
  const Notify = global.MedGuardNotify;

  function isSupported() {
    return typeof global.speechSynthesis !== "undefined" && typeof global.SpeechSynthesisUtterance !== "undefined";
  }

  function stopSpeaking() {
    if (isSupported()) {
      try { global.speechSynthesis.cancel(); } catch { /* ignore */ }
    }
  }

  function buildScheduleSpeechText(patient, medications) {
    const active = medications.filter(
      (m) => m.patientId === patient.id && (m.status === "active" || m.status === "pending_review") && !(m.missingFields || []).includes("timesOfDay")
    );
    if (!active.length) {
      return `Hello ${patient.fullName}. There are currently no scheduled active medicines on your MedGuard profile.`;
    }
    const parts = [`Daily medicine schedule for ${patient.fullName}.`];
    ["morning", "afternoon", "evening", "night"].forEach((slot) => {
      const meds = active.filter((m) => (m.timesOfDay || []).includes(slot));
      if (!meds.length) return;
      const list = meds
        .map((m) => `${m.brandName}, ${m.strengthLabel}${m.instructions ? `, ${m.instructions}` : ""}${m.status === "pending_review" ? ", note: pharmacist review pending" : ""}`)
        .join("; ");
      parts.push(`For ${SLOT_META[slot].label}: ${list}.`);
    });
    return parts.join(" ");
  }

  function speakSchedule(patient, medications) {
    const text = buildScheduleSpeechText(patient, medications);
    if (!isSupported()) {
      Notify.info("Voice Readout Preview", text);
      return false;
    }
    try {
      global.speechSynthesis.cancel();
      const utter = new global.SpeechSynthesisUtterance(text);
      utter.lang = "en-IN";
      utter.rate = 0.94;
      utter.pitch = 1.0;
      global.speechSynthesis.speak(utter);
      Notify.success(`Reading ${patient.fullName}'s schedule aloud`, "Click Stop Voice anytime to mute.");
      return true;
    } catch {
      Notify.info("Voice Readout Preview", text);
      return false;
    }
  }

  global.MedGuardServices = global.MedGuardServices || {};
  global.MedGuardServices.speakSchedule = speakSchedule;
  global.MedGuardServices.stopSpeaking = stopSpeaking;
  global.MedGuardServices.buildScheduleSpeechText = buildScheduleSpeechText;
})(window);
