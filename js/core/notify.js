/**
 * MEDGUARD 360 — Notifications & Confirm Dialog Wrapper (SweetAlert2 + Fallback)
 */
(function (global) {
  "use strict";

  function fallbackToast(message, type) {
    let wrap = document.getElementById("fallback-toast-wrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "fallback-toast-wrap";
      document.body.appendChild(wrap);
    }
    const el = document.createElement("div");
    el.className = `fallback-toast fallback-toast-${type || "info"}`;
    el.textContent = message;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }

  function toast(title, options) {
    const opts = options || {};
    const icon = opts.icon || "info"; // success | info | warning | error
    const text = opts.description || "";

    if (global.Swal && typeof global.Swal.fire === "function") {
      global.Swal.fire({
        toast: true,
        position: "top-end",
        icon: icon,
        title: title,
        text: text || undefined,
        showConfirmButton: false,
        timer: opts.timer || 3600,
        timerProgressBar: true,
        customClass: { popup: "mg-swal-toast" },
      });
    } else {
      fallbackToast(text ? `${title} — ${text}` : title, icon);
    }
  }

  async function confirmDialog(options) {
    const opts = options || {};
    if (global.Swal && typeof global.Swal.fire === "function") {
      const result = await global.Swal.fire({
        title: opts.title || "Confirm Action",
        text: opts.text || "",
        icon: opts.icon || "question",
        showCancelButton: true,
        confirmButtonText: opts.confirmText || "Confirm",
        cancelButtonText: opts.cancelText || "Cancel",
        confirmButtonColor: opts.danger ? "#DC4655" : "#1463D9",
        cancelButtonColor: "#64748B",
      });
      return Boolean(result.isConfirmed);
    }
    return global.confirm(opts.text || opts.title || "Confirm?");
  }

  function playGentleChime() {
    try {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [587.33, 880].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.16);
        gain.gain.setValueAtTime(0.001, now + idx * 0.16);
        gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.16 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.16 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.16);
        osc.stop(now + idx * 0.16 + 0.38);
      });
    } catch { /* ignore if blocked */ }
  }

  async function showLiveReminderPrompt(patientName, medName, slotLabel, onAction) {
    playGentleChime();
    if (global.Swal && typeof global.Swal.fire === "function") {
      const res = await global.Swal.fire({
        title: `Dose Reminder — ${slotLabel}`,
        html: `<div style="font-size:0.9rem;color:#334155;">Time for <strong>${patientName}</strong>&rsquo;s scheduled medicine:<br/><strong style="color:#1463D9;font-size:1.05rem;">${medName}</strong></div>`,
        icon: "info",
        showCancelButton: true,
        showDenyButton: true,
        confirmButtonText: "Mark Taken",
        denyButtonText: "Skip Dose",
        cancelButtonText: "Snooze 15m",
        confirmButtonColor: "#16A36A",
        denyButtonColor: "#E9A23B",
        cancelButtonColor: "#64748B",
      });
      if (res.isConfirmed) onAction("taken");
      else if (res.isDenied) onAction("skipped");
      else toast("Snoozed reminder for 15 minutes (demo).", { icon: "info" });
    } else {
      toast(`Dose Reminder: ${medName} for ${patientName}`, { icon: "info" });
    }
  }

  global.MedGuardNotify = {
    success(msg, description) { toast(msg, { icon: "success", description }); },
    info(msg, description) { toast(msg, { icon: "info", description }); },
    warning(msg, description) { toast(msg, { icon: "warning", description, timer: 4600 }); },
    error(msg, description) { toast(msg, { icon: "error", description, timer: 4500 }); },
    confirm: confirmDialog,
    playGentleChime,
    showLiveReminderPrompt,
  };
})(window);
