/**
 * MEDGUARD 360 — PDF Export Service (jsPDF + jspdf-autotable UMD)
 */
(function (global) {
  "use strict";

  const { formatShortDate } = global.MedGuardUtils;

  function getJsPdfCtor() {
    if (global.jspdf && global.jspdf.jsPDF) return global.jspdf.jsPDF;
    if (typeof global.jsPDF === "function") return global.jsPDF;
    return null;
  }

  function addHeader(doc, title, subtitle) {
    doc.setFillColor(20, 99, 217);
    doc.rect(0, 0, 210, 30, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("MEDGUARD 360", 14, 14);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.text("One Patient. One Health Profile. Complete Healthcare Intelligence.", 14, 21);
    doc.setFontSize(8.5);
    doc.text("PROTOTYPE DEMO REPORT", 154, 14);
    doc.text(`Generated: ${formatShortDate(new Date().toISOString())}`, 154, 21);
    doc.setTextColor(20, 36, 58);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text(title, 14, 41);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(113, 128, 150);
    doc.text(subtitle, 14, 47);
  }

  function addDisclaimerFooter(doc) {
    const pages = doc.getNumberOfPages();
    for (let i = 1; i <= pages; i++) {
      doc.setPage(i);
      doc.setDrawColor(226, 232, 240);
      doc.line(14, 280, 196, 280);
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(
        "DEMO PROTOTYPE DISCLAIMER: Fictional seeded patient data and simulated decision-support rules only. NOT clinically validated; verify all medication decisions with a licensed doctor or pharmacist.",
        14,
        286,
        { maxWidth: 165 }
      );
      doc.text(`Page ${i} of ${pages}`, 182, 286);
    }
  }

  function exportSafetyReportPdf({ patient, medications, alerts, reviews }) {
    const JsPDF = getJsPdfCtor();
    if (!JsPDF) {
      global.MedGuardNotify.error("PDF library unavailable", "Ensure internet connection loaded jsPDF from CDN.");
      return false;
    }
    const doc = new JsPDF();
    addHeader(doc, "Consolidated Medicine Safety Report", `Patient: ${patient.fullName} (${patient.age}Y / ${patient.gender}, Blood Group ${patient.bloodGroup}) • ABHA Demo: ${patient.abhaDemoId}`);

    const patientMeds = medications.filter((m) => m.patientId === patient.id && (m.status === "active" || m.status === "pending_review"));
    const patientReviews = reviews.filter((r) => r.patientId === patient.id);

    doc.setFillColor(245, 248, 252);
    doc.roundedRect(14, 53, 182, 16, 2, 2, "F");
    doc.setTextColor(20, 36, 58);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.text("Documented Allergies:", 18, 60);
    doc.setFont("helvetica", "normal");
    doc.text(patient.allergies.length ? patient.allergies.map((a) => `${a.substance} (${a.severity})`).join(", ") : "None recorded in demo profile", 58, 60, { maxWidth: 132 });
    doc.text(`Active Medications: ${patientMeds.length}  |  Safety Flags: ${alerts.length}  |  Pharmacist Reviews: ${patientReviews.length}`, 18, 66);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("1. Consolidated Active & Pending Medications", 14, 78);
    if (typeof doc.autoTable === "function") {
      doc.autoTable({
        startY: 82,
        head: [["Brand", "Active Ingredient(s)", "Strength", "Prescriber", "Frequency", "Status"]],
        body: patientMeds.map((m) => [m.brandName, (m.activeIngredients || []).map((i) => i.name).join(" + ") || "Unverified", m.strengthLabel || "—", m.prescribingDoctorName, m.frequencyLabel, m.status.replace(/_/g, " ")]),
        styles: { fontSize: 8, cellPadding: 2.5, textColor: [20, 36, 58] },
        headStyles: { fillColor: [20, 99, 217], textColor: 255, fontStyle: "bold" },
        alternateRowStyles: { fillColor: [248, 250, 253] },
      });
    }

    const y1 = (doc.lastAutoTable && doc.lastAutoTable.finalY) || 130;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("2. Automated Safety Flags (Simulated Rules)", 14, y1 + 10);
    if (!alerts.length) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.text("No known alerts triggered in the sample demo rule set. Absence of an alert does not guarantee safety.", 14, y1 + 17, { maxWidth: 180 });
    } else if (typeof doc.autoTable === "function") {
      doc.autoTable({
        startY: y1 + 14,
        head: [["Type", "Severity", "Alert Title", "Medicines", "Review Status"]],
        body: alerts.map((a) => [a.type.replace(/_/g, " "), a.severity.toUpperCase(), a.title, a.involvedBrandNames.join(", "), a.reviewStatus.replace(/_/g, " ")]),
        styles: { fontSize: 8, cellPadding: 2.5 },
        headStyles: { fillColor: [14, 170, 160], textColor: 255, fontStyle: "bold" },
      });
    }

    const y2 = (doc.lastAutoTable && doc.lastAutoTable.finalY) || y1 + 26;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("3. Pharmacist Review Audit Trail", 14, y2 + 10);
    if (patientReviews.length && typeof doc.autoTable === "function") {
      doc.autoTable({
        startY: y2 + 14,
        head: [["Review ID", "Pharmacist", "Status", "Notes / Reason"]],
        body: patientReviews.map((r) => [r.id, r.pharmacistName, r.status.replace(/_/g, " "), r.resolutionNote || r.clarificationQuestion || r.reason || r.summary]),
        styles: { fontSize: 8, cellPadding: 2.5 },
        headStyles: { fillColor: [20, 36, 58], textColor: 255 },
      });
    } else {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.text("No pharmacist reviews recorded yet for this patient.", 14, y2 + 17);
    }

    addDisclaimerFooter(doc);
    doc.save(`MedGuard360_SafetyReport_${patient.fullName.replace(/\s+/g, "_")}.pdf`);
    return true;
  }

  function exportHealthPassportPdf({ patient, medications, diagnostics }) {
    const JsPDF = getJsPdfCtor();
    if (!JsPDF) {
      global.MedGuardNotify.error("PDF library unavailable", "Ensure internet connection loaded jsPDF from CDN.");
      return false;
    }
    const doc = new JsPDF();
    addHeader(doc, "Digital Health Passport Summary", `Unified Lifetime Health Profile (Demo) • ${patient.fullName}`);

    if (typeof doc.autoTable === "function") {
      doc.autoTable({
        startY: 54,
        head: [["Profile Field", "Value", "Profile Field", "Value"]],
        body: [
          ["Full Name", patient.fullName, "Blood Group", patient.bloodGroup],
          ["Age / Gender", `${patient.age}Y / ${patient.gender}`, "ABHA Demo ID", patient.abhaDemoId],
          ["Phone", patient.phone, "Location", `${patient.city}, ${patient.state}`],
          ["Height / Weight", `${patient.heightCm} cm / ${patient.weightKg} kg`, "Allergies", patient.allergies.map((a) => a.substance).join(", ") || "None recorded"],
        ],
        styles: { fontSize: 8.5, cellPadding: 2.8 },
        headStyles: { fillColor: [20, 99, 217], textColor: 255 },
      });

      let y = ((doc.lastAutoTable && doc.lastAutoTable.finalY) || 90) + 10;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("Medical Conditions", 14, y);
      doc.autoTable({
        startY: y + 4,
        head: [["Condition", "Diagnosed", "Status", "Notes"]],
        body: patient.conditions.length ? patient.conditions.map((c) => [c.name, formatShortDate(c.diagnosedDate), c.status, c.notes || "—"]) : [["None recorded", "—", "—", "—"]],
        styles: { fontSize: 8, cellPadding: 2.4 },
        headStyles: { fillColor: [14, 170, 160], textColor: 255 },
      });

      y = ((doc.lastAutoTable && doc.lastAutoTable.finalY) || y + 25) + 10;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("Active & Recent Medications", 14, y);
      const pMeds = medications.filter((m) => m.patientId === patient.id);
      doc.autoTable({
        startY: y + 4,
        head: [["Brand", "Generic", "Strength", "Prescriber", "Status"]],
        body: pMeds.length ? pMeds.map((m) => [m.brandName, m.genericName, m.strengthLabel, m.prescribingDoctorName, m.status]) : [["None recorded", "—", "—", "—", "—"]],
        styles: { fontSize: 8, cellPadding: 2.4 },
        headStyles: { fillColor: [20, 99, 217], textColor: 255 },
      });

      y = ((doc.lastAutoTable && doc.lastAutoTable.finalY) || y + 25) + 10;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("Diagnostic Reports", 14, y);
      const pLabs = diagnostics.filter((d) => d.patientId === patient.id);
      doc.autoTable({
        startY: y + 4,
        head: [["Test", "Date", "Lab", "Doctor Review"]],
        body: pLabs.length ? pLabs.map((l) => [l.testName, formatShortDate(l.testDate), l.labName, l.doctorReviewStatus.replace(/_/g, " ")]) : [["None recorded", "—", "—", "—"]],
        styles: { fontSize: 8, cellPadding: 2.4 },
        headStyles: { fillColor: [20, 36, 58], textColor: 255 },
      });
    }

    addDisclaimerFooter(doc);
    doc.save(`MedGuard360_HealthPassport_${patient.fullName.replace(/\s+/g, "_")}.pdf`);
    return true;
  }

  async function exportEmergencyCardPdf({ patient, medications }) {
    const JsPDF = getJsPdfCtor();
    if (!JsPDF) {
      global.MedGuardNotify.error("PDF library unavailable", "Ensure internet connection loaded jsPDF from CDN.");
      return false;
    }
    const doc = new JsPDF({ orientation: "landscape", unit: "mm", format: "a5" });
    doc.setFillColor(220, 70, 85);
    doc.rect(0, 0, 210, 22, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.text("MEDGUARD 360  •  EMERGENCY HEALTH CARD (DEMO)", 12, 13);
    doc.setFontSize(8.5);
    doc.setFont("helvetica", "normal");
    doc.text("Sample Prototype Data — Verify Clinically", 145, 13);

    doc.setTextColor(20, 36, 58);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text(patient.fullName, 12, 34);
    doc.setFontSize(10);
    doc.setTextColor(91, 107, 130);
    doc.text(`${patient.age}Y / ${patient.gender}  •  ABHA Demo: ${patient.abhaDemoId}`, 12, 40);

    doc.setFillColor(252, 235, 237);
    doc.roundedRect(12, 45, 36, 18, 2, 2, "F");
    doc.setTextColor(180, 35, 51);
    doc.setFontSize(7.5);
    doc.text("BLOOD GROUP", 16, 51);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.text(patient.bloodGroup, 16, 59);

    doc.setFillColor(253, 244, 230);
    doc.roundedRect(53, 45, 96, 18, 2, 2, "F");
    doc.setTextColor(168, 105, 16);
    doc.setFontSize(7.5);
    doc.text("KNOWN ALLERGIES", 57, 51);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.text(patient.allergies.map((a) => a.substance).join(", ") || "None recorded", 57, 57, { maxWidth: 88 });

    const emergencyMeds = medications.filter((m) => m.patientId === patient.id && (m.status === "active" || m.status === "pending_review")).slice(0, 6);
    const qrPayload = JSON.stringify({
      demo: true,
      app: "MEDGUARD 360",
      patient: patient.fullName,
      bloodGroup: patient.bloodGroup,
      allergies: patient.allergies.map((a) => a.substance),
      conditions: patient.emergencyPrivacy.showConditions ? patient.conditions.map((c) => c.name) : "hidden",
      emergencyContact: patient.emergencyPrivacy.showContacts ? (patient.emergencyContacts[0] && patient.emergencyContacts[0].phone) : "hidden",
    });
    const qrDataUrl = await global.MedGuardServices.generateEmergencyQrDataUrl(qrPayload);
    if (qrDataUrl) {
      doc.addImage(qrDataUrl, "PNG", 156, 30, 42, 42);
      doc.setFontSize(7);
      doc.setTextColor(100, 116, 139);
      doc.text("DEMO QR — SAMPLE DATA", 160, 76);
    }

    doc.setTextColor(20, 36, 58);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.text("Critical Conditions", 12, 72);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.text(patient.emergencyPrivacy.showConditions ? patient.conditions.map((c) => `• ${c.name}`).join("\n") || "None recorded" : "Hidden by privacy setting", 12, 77, { maxWidth: 136 });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.text("Active / Emergency Medicines", 12, 98);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.text(patient.emergencyPrivacy.showMedicines ? emergencyMeds.map((m) => `• ${m.brandName} (${m.genericName} ${m.strengthLabel})`).join("\n") || "None" : "Hidden by privacy setting", 12, 103, { maxWidth: 136 });

    if (patient.emergencyPrivacy.showContacts) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.text("Emergency Contacts", 152, 88);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      patient.emergencyContacts.slice(0, 2).forEach((c, idx) => {
        doc.text(`${c.name} (${c.relationship})\n${c.phone}`, 152, 94 + idx * 12);
      });
    }

    doc.setFontSize(7);
    doc.setTextColor(113, 128, 150);
    doc.text("Prototype emergency card containing fictional demo data only. Not for real medical emergencies.", 12, 140);
    doc.save(`MedGuard360_EmergencyCard_${patient.fullName.replace(/\s+/g, "_")}.pdf`);
    return true;
  }

  global.MedGuardServices = global.MedGuardServices || {};
  global.MedGuardServices.exportSafetyReportPdf = exportSafetyReportPdf;
  global.MedGuardServices.exportHealthPassportPdf = exportHealthPassportPdf;
  global.MedGuardServices.exportEmergencyCardPdf = exportEmergencyCardPdf;
})(window);
