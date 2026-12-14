/**
 * MEDGUARD 360 — Browser-Side Tesseract.js OCR Wrapper with Safe Fallback
 */
(function (global) {
  "use strict";

  async function runBrowserOcr(imageSrc, catalogue, onProgress) {
    const progress = onProgress || (() => {});
    try {
      if (!global.Tesseract || typeof global.Tesseract.createWorker !== "function") {
        throw new Error("Tesseract.js CDN library did not load (check internet connection)");
      }
      progress(10, "Loading local OCR worker (Tesseract.js)...");
      const worker = await global.Tesseract.createWorker("eng", 1, {
        logger(m) {
          if (m.status === "recognizing text" && typeof m.progress === "number") {
            progress(Math.round(25 + m.progress * 65), "Reading prescription text locally...");
          } else if (m.status) {
            progress(20, `Preparing OCR: ${m.status}`);
          }
        },
      });
      const result = await worker.recognize(imageSrc);
      await worker.terminate();

      const rawText = (result.data && result.data.text ? result.data.text : "").trim();
      const confidence = Math.max(0, Math.min(1, ((result.data && result.data.confidence) || 0) / 100));
      progress(95, "Matching extracted text to demo catalogue...");
      const extractedItems = global.MedGuardServices.parseOcrTextToCandidates(rawText, catalogue, confidence);
      const lowConf = confidence < 0.65 || extractedItems.some((e) => e.needsManualVerification);
      progress(100, "Scan complete");

      return {
        rawText: rawText || "(No legible text detected in uploaded image)",
        confidence,
        mode: "tesseract_browser",
        warning: lowConf
          ? "OCR confidence is limited (common with handwritten slips or angled photos). Please review and correct every medicine field manually before confirming."
          : null,
        extractedItems,
      };
    } catch (err) {
      progress(100, "Switched to manual entry fallback");
      return {
        rawText: "",
        confidence: 0,
        mode: "fallback_manual",
        warning: `Browser OCR could not complete (${err && err.message ? err.message : "unavailable"}). No dosages were invented — please use a sample prescription preset or add medicines manually.`,
        extractedItems: [],
      };
    }
  }

  global.MedGuardServices = global.MedGuardServices || {};
  global.MedGuardServices.runBrowserOcr = runBrowserOcr;
})(window);
