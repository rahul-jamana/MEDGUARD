/**
 * MEDGUARD 360 — Offline QR Code Generator using QRCode.js
 */
(function (global) {
  "use strict";

  async function generateEmergencyQrDataUrl(payload) {
    return new Promise((resolve) => {
      try {
        const host = document.getElementById("qr-offscreen");
        if (!host || typeof global.QRCode !== "function") {
          resolve("");
          return;
        }
        host.innerHTML = "";
        const correctLevel = global.QRCode.CorrectLevel ? global.QRCode.CorrectLevel.M : 0;
        new global.QRCode(host, {
          text: String(payload),
          width: 280,
          height: 280,
          colorDark: "#14243A",
          colorLight: "#FFFFFF",
          correctLevel,
        });

        setTimeout(() => {
          const canvas = host.querySelector("canvas");
          if (canvas && typeof canvas.toDataURL === "function") {
            resolve(canvas.toDataURL("image/png"));
            return;
          }
          const img = host.querySelector("img");
          resolve(img && img.src ? img.src : "");
        }, 40);
      } catch (err) {
        console.error("[QR Generator] error:", err);
        resolve("");
      }
    });
  }

  global.MedGuardServices = global.MedGuardServices || {};
  global.MedGuardServices.generateEmergencyQrDataUrl = generateEmergencyQrDataUrl;
})(window);
