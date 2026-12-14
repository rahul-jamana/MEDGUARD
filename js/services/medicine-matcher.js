/**
 * MEDGUARD 360 — Medicine Brand-to-Ingredient Matcher & OCR Text Parser
 * Includes fix ensuring numeric strength tokens (e.g. "650") never match as brand words.
 */
(function (global) {
  "use strict";

  const { normalizeText, uid } = global.MedGuardUtils;

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function matchMedicineInCatalogue(rawQuery, catalogue) {
    const q = normalizeText(rawQuery);
    if (!q) return { item: null, confidence: 0 };

    let best = null;
    let bestScore = 0;

    for (const med of catalogue) {
      const brand = normalizeText(med.brandName);
      const generic = normalizeText(med.genericName);
      const brandTokens = brand.split(" ").filter((t) => t.length >= 2);
      const qTokens = q.split(" ");

      let score = 0;

      if (q === brand) {
        score = 1.0;
      } else if (new RegExp(`(?:^|\\s)${escapeRegex(brand)}(?:\\s|$)`).test(q)) {
        score = 0.94;
      } else if (q.includes(brand) || brand.includes(q)) {
        score = Math.min(0.92, 0.74 + (Math.min(q.length, brand.length) / Math.max(q.length, brand.length)) * 0.18);
      } else {
        const primary = brandTokens.find((t) => /[a-z]{3,}/.test(t));
        if (primary && new RegExp(`(?:^|\\s)${escapeRegex(primary)}(?:\\s|$)`).test(q)) {
          score = 0.64;
          const strengthDigits = med.strengthLabel.match(/\d+/g) || [];
          const matchedStrength = strengthDigits.some((d) => q.includes(d));
          if (matchedStrength) score += 0.26;
          else if (strengthDigits.length > 0 && /\d+/.test(q)) score -= 0.18;
        } else if (generic && generic.length >= 5 && q.includes(generic)) {
          score = 0.68;
          const strengthDigits = med.strengthLabel.match(/\d+/g) || [];
          if (strengthDigits.some((d) => q.includes(d))) score += 0.2;
        } else {
          const alphaHits = brandTokens.filter((t) => /[a-z]{3,}/.test(t) && qTokens.includes(t)).length;
          const hits = brandTokens.filter((t) => qTokens.includes(t)).length;
          if (alphaHits >= 1 && hits >= 2) score = 0.56 + hits * 0.1;
        }
      }

      if (score > bestScore) {
        bestScore = score;
        best = med;
      }
    }

    return bestScore >= 0.55
      ? { item: best, confidence: Number(bestScore.toFixed(2)) }
      : { item: null, confidence: bestScore };
  }

  function parseOcrTextToCandidates(ocrText, catalogue, baseOcrConfidence) {
    const baseConf = typeof baseOcrConfidence === "number" ? baseOcrConfidence : 0.75;
    const lines = String(ocrText || "")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length >= 3);

    const items = [];
    const seenIds = new Set();

    for (const line of lines) {
      const match = matchMedicineInCatalogue(line, catalogue);
      if (match.item && !seenIds.has(match.item.id)) {
        seenIds.add(match.item.id);
        const lower = line.toLowerCase();
        const uncertainFields = [];
        let frequencyLabel = "As prescribed";
        const timesOfDay = [];

        if (/\b1\s*-\s*1\s*-\s*1\b|\btid\b|thrice/.test(lower)) {
          frequencyLabel = "1 tab TID (Morning, Afternoon, Night)";
          timesOfDay.push("morning", "afternoon", "night");
        } else if (/\b1\s*-\s*0\s*-\s*1\b|\bbid\b|\bbd\b|twice/.test(lower)) {
          frequencyLabel = "1 tab BID (Morning, Night)";
          timesOfDay.push("morning", "night");
        } else if (/\b1\s*-\s*0\s*-\s*0\b|\bod\b|morning/.test(lower)) {
          frequencyLabel = "1 tab OD (Morning)";
          timesOfDay.push("morning");
        } else if (/\bhs\b|night|bedtime/.test(lower)) {
          frequencyLabel = "Once nightly";
          timesOfDay.push("night");
        } else {
          uncertainFields.push("frequencyLabel", "timesOfDay");
        }

        const durMatch = lower.match(/(?:x|for)\s*(\d{1,3})\s*(?:d|day|days)\b/);
        const durationDays = durMatch ? Number(durMatch[1]) : undefined;
        if (!durationDays) uncertainFields.push("durationDays");

        const combined = Number(Math.min(0.98, Math.max(0.25, match.confidence * 0.6 + baseConf * 0.4)).toFixed(2));
        items.push({
          id: uid("ext"),
          rawText: line,
          brandName: match.item.brandName,
          catalogueId: match.item.id,
          genericName: match.item.genericName,
          activeIngredients: match.item.activeIngredients.map((i) => ({ ...i })),
          strengthLabel: match.item.strengthLabel,
          dosageForm: match.item.dosageForm,
          frequencyLabel,
          timesOfDay,
          durationDays,
          instructions: match.item.foodInstruction || "",
          confidence: combined,
          needsManualVerification: combined < 0.8 || uncertainFields.length > 0,
          confirmed: combined >= 0.85 && uncertainFields.length === 0,
          uncertainFields,
        });
      }
    }

    if (items.length === 0) {
      items.push({
        id: uid("ext"),
        rawText: lines.slice(0, 3).join(" / ") || "No readable medicine text detected",
        brandName: "",
        genericName: "",
        activeIngredients: [],
        strengthLabel: "",
        dosageForm: "Tablet",
        frequencyLabel: "As prescribed",
        timesOfDay: [],
        durationDays: undefined,
        instructions: "",
        confidence: Math.min(0.35, baseConf),
        needsManualVerification: true,
        confirmed: false,
        uncertainFields: ["brandName", "activeIngredients", "strengthLabel", "timesOfDay", "durationDays"],
      });
    }

    return items;
  }

  global.MedGuardServices = global.MedGuardServices || {};
  global.MedGuardServices.matchMedicineInCatalogue = matchMedicineInCatalogue;
  global.MedGuardServices.parseOcrTextToCandidates = parseOcrTextToCandidates;
})(window);
