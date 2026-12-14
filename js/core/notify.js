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

  global.MedGuardNotify = {
    success(msg, description) { toast(msg, { icon: "success", description }); },
    info(msg, description) { toast(msg, { icon: "info", description }); },
    warning(msg, description) { toast(msg, { icon: "warning", description, timer: 4600 }); },
    error(msg, description) { toast(msg, { icon: "error", description, timer: 4500 }); },
    confirm: confirmDialog,
  };
})(window);
