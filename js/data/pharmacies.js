/**
 * MEDGUARD 360 — 5 Sample Bengaluru Pharmacy Profiles & Demo Inventory
 */
(function (global) {
  "use strict";

  const { isoDaysFromNow } = global.MedGuardUtils;

  function buildSeedPharmacies() {
    return [
      {
        id: "ph-apollo-indira", name: "MedGuard Partner Pharmacy — Indiranagar (Demo)", neighborhood: "100 Feet Road, Indiranagar", city: "Bengaluru", address: "No. 412, 100 Feet Road, Indiranagar, Bengaluru 560038", distanceKmDemo: 1.2, operatingHours: "Open 24 Hours", isOpen24x7: true, phone: "+91 80 4110 8821", licenseDemoCode: "KA-BNG-DEMO-10294", leadPharmacist: "R. Deshmukh, B.Pharm", ratingDemo: 4.8, homeDelivery: true,
        inventory: [
          { catalogueId: "med-crocin-500", stockQty: 42, reorderThreshold: 15, batchNumber: "CR2604A", expiryDate: isoDaysFromNow(420), status: "in_stock", samplePriceInr: 22 },
          { catalogueId: "med-dolo-500", stockQty: 58, reorderThreshold: 20, batchNumber: "DL526B", expiryDate: isoDaysFromNow(360), status: "in_stock", samplePriceInr: 16 },
          { catalogueId: "med-calpol-500", stockQty: 26, reorderThreshold: 15, batchNumber: "CP502C", expiryDate: isoDaysFromNow(280), status: "in_stock", samplePriceInr: 15 },
          { catalogueId: "med-pacimol-500", stockQty: 11, reorderThreshold: 15, batchNumber: "PM509K", expiryDate: isoDaysFromNow(240), status: "low_stock", samplePriceInr: 12 },
          { catalogueId: "med-dolo-650", stockQty: 65, reorderThreshold: 25, batchNumber: "DL651A", expiryDate: isoDaysFromNow(510), status: "in_stock", samplePriceInr: 34 },
          { catalogueId: "med-pan-40", stockQty: 12, reorderThreshold: 15, batchNumber: "PN404X", expiryDate: isoDaysFromNow(180), status: "low_stock", samplePriceInr: 155 },
          { catalogueId: "med-pantocid-40", stockQty: 29, reorderThreshold: 12, batchNumber: "PT401B", expiryDate: isoDaysFromNow(300), status: "in_stock", samplePriceInr: 148 },
          { catalogueId: "med-telma-40", stockQty: 34, reorderThreshold: 15, batchNumber: "TM408J", expiryDate: isoDaysFromNow(210), status: "in_stock", samplePriceInr: 218 },
          { catalogueId: "med-telmikind-40", stockQty: 8, reorderThreshold: 12, batchNumber: "TK402M", expiryDate: isoDaysFromNow(38), status: "expiring_soon", samplePriceInr: 74 },
          { catalogueId: "med-augmentin-625", stockQty: 18, reorderThreshold: 10, batchNumber: "AG625R", expiryDate: isoDaysFromNow(140), status: "in_stock", samplePriceInr: 204 },
          { catalogueId: "med-glycomet-500", stockQty: 50, reorderThreshold: 20, batchNumber: "GL509D", expiryDate: isoDaysFromNow(320), status: "in_stock", samplePriceInr: 44 },
          { catalogueId: "med-ecosprin-75", stockQty: 44, reorderThreshold: 15, batchNumber: "EC752E", expiryDate: isoDaysFromNow(390), status: "in_stock", samplePriceInr: 6 },
          { catalogueId: "med-atorva-10", stockQty: 19, reorderThreshold: 15, batchNumber: "AT104F", expiryDate: isoDaysFromNow(52), status: "expiring_soon", samplePriceInr: 96 },
          { catalogueId: "med-thyronorm-50", stockQty: 24, reorderThreshold: 10, batchNumber: "TN501G", expiryDate: isoDaysFromNow(400), status: "in_stock", samplePriceInr: 185 },
          { catalogueId: "med-shelcal-500", stockQty: 30, reorderThreshold: 12, batchNumber: "SH502H", expiryDate: isoDaysFromNow(260), status: "in_stock", samplePriceInr: 138 },
          { catalogueId: "med-okacet-10", stockQty: 0, reorderThreshold: 10, batchNumber: "OK100Z", expiryDate: isoDaysFromNow(30), status: "out_of_stock", samplePriceInr: 22 },
          { catalogueId: "med-combiflam", stockQty: 31, reorderThreshold: 12, batchNumber: "CF403L", expiryDate: isoDaysFromNow(210), status: "in_stock", samplePriceInr: 46 },
          { catalogueId: "med-warf-5", stockQty: 7, reorderThreshold: 10, batchNumber: "WF500P", expiryDate: isoDaysFromNow(160), status: "low_stock", samplePriceInr: 78 },
        ],
      },
      {
        id: "ph-medplus-koramangala", name: "CareTrust Chemist — Koramangala (Demo)", neighborhood: "4th Block, Koramangala", city: "Bengaluru", address: "18, 80 Feet Road, 4th Block, Koramangala, Bengaluru 560034", distanceKmDemo: 3.4, operatingHours: "7:30 AM – 11:00 PM", isOpen24x7: false, phone: "+91 80 4123 5510", licenseDemoCode: "KA-BNG-DEMO-20811", leadPharmacist: "Sneha Krishnan, Pharm.D", ratingDemo: 4.6, homeDelivery: true,
        inventory: [
          { catalogueId: "med-crocin-500", stockQty: 30, reorderThreshold: 15, batchNumber: "CR2611B", expiryDate: isoDaysFromNow(390), status: "in_stock", samplePriceInr: 21 },
          { catalogueId: "med-dolo-650", stockQty: 40, reorderThreshold: 20, batchNumber: "DL652Q", expiryDate: isoDaysFromNow(330), status: "in_stock", samplePriceInr: 33 },
          { catalogueId: "med-pacimol-500", stockQty: 52, reorderThreshold: 15, batchNumber: "PM510T", expiryDate: isoDaysFromNow(410), status: "in_stock", samplePriceInr: 12 },
          { catalogueId: "med-p650", stockQty: 25, reorderThreshold: 10, batchNumber: "P650AA", expiryDate: isoDaysFromNow(310), status: "in_stock", samplePriceInr: 20 },
          { catalogueId: "med-glucophage-500", stockQty: 22, reorderThreshold: 10, batchNumber: "GP500B", expiryDate: isoDaysFromNow(270), status: "in_stock", samplePriceInr: 30 },
          { catalogueId: "med-moxikind-625", stockQty: 14, reorderThreshold: 10, batchNumber: "MK625C", expiryDate: isoDaysFromNow(180), status: "in_stock", samplePriceInr: 142 },
          { catalogueId: "med-storvas-10", stockQty: 9, reorderThreshold: 12, batchNumber: "ST102D", expiryDate: isoDaysFromNow(44), status: "expiring_soon", samplePriceInr: 82 },
          { catalogueId: "med-okacet-10", stockQty: 38, reorderThreshold: 10, batchNumber: "OK108E", expiryDate: isoDaysFromNow(290), status: "in_stock", samplePriceInr: 22 },
          { catalogueId: "med-combiflam", stockQty: 10, reorderThreshold: 15, batchNumber: "CF409N", expiryDate: isoDaysFromNow(240), status: "low_stock", samplePriceInr: 46 },
          { catalogueId: "med-brufen-400", stockQty: 19, reorderThreshold: 10, batchNumber: "BR401F", expiryDate: isoDaysFromNow(320), status: "in_stock", samplePriceInr: 24 },
        ],
      },
      {
        id: "ph-janaushadhi-jayanagar", name: "Jan Aushadhi Generic Kendra — Jayanagar (Demo)", neighborhood: "4th Block, Jayanagar", city: "Bengaluru", address: "Shop 7, Near BDA Complex, Jayanagar, Bengaluru 560011", distanceKmDemo: 5.1, operatingHours: "8:00 AM – 9:30 PM", isOpen24x7: false, phone: "+91 80 2663 9012", licenseDemoCode: "KA-BNG-DEMO-33490", leadPharmacist: "Karthik Rao, B.Pharm", ratingDemo: 4.5, homeDelivery: false,
        inventory: [
          { catalogueId: "med-pacimol-500", stockQty: 120, reorderThreshold: 30, batchNumber: "PM520J", expiryDate: isoDaysFromNow(460), status: "in_stock", samplePriceInr: 11 },
          { catalogueId: "med-p650", stockQty: 88, reorderThreshold: 25, batchNumber: "P650JA", expiryDate: isoDaysFromNow(440), status: "in_stock", samplePriceInr: 19 },
          { catalogueId: "med-telmikind-40", stockQty: 46, reorderThreshold: 15, batchNumber: "TK408J", expiryDate: isoDaysFromNow(350), status: "in_stock", samplePriceInr: 72 },
          { catalogueId: "med-storvas-10", stockQty: 32, reorderThreshold: 15, batchNumber: "ST109J", expiryDate: isoDaysFromNow(280), status: "in_stock", samplePriceInr: 80 },
          { catalogueId: "med-moxikind-625", stockQty: 6, reorderThreshold: 10, batchNumber: "MK629J", expiryDate: isoDaysFromNow(60), status: "low_stock", samplePriceInr: 138 },
          { catalogueId: "med-glucophage-500", stockQty: 54, reorderThreshold: 20, batchNumber: "GP508J", expiryDate: isoDaysFromNow(390), status: "in_stock", samplePriceInr: 29 },
        ],
      },
      {
        id: "ph-wellness-whitefield", name: "Aster Valley Hospital Pharmacy (Demo)", neighborhood: "ITPL Main Road, Whitefield", city: "Bengaluru", address: "Ground Floor, Aster Valley Hospital, Whitefield, Bengaluru 560066", distanceKmDemo: 8.7, operatingHours: "Open 24 Hours", isOpen24x7: true, phone: "+91 80 4342 0299", licenseDemoCode: "KA-BNG-DEMO-44102", leadPharmacist: "Arjun Menon, M.Pharm", ratingDemo: 4.9, homeDelivery: true,
        inventory: [
          { catalogueId: "med-augmentin-625", stockQty: 38, reorderThreshold: 15, batchNumber: "AG627W", expiryDate: isoDaysFromNow(300), status: "in_stock", samplePriceInr: 204 },
          { catalogueId: "med-calpol-650", stockQty: 28, reorderThreshold: 15, batchNumber: "CP650W", expiryDate: isoDaysFromNow(320), status: "in_stock", samplePriceInr: 31 },
          { catalogueId: "med-pantocid-40", stockQty: 41, reorderThreshold: 15, batchNumber: "PT408W", expiryDate: isoDaysFromNow(290), status: "in_stock", samplePriceInr: 148 },
          { catalogueId: "med-ecosprin-75", stockQty: 60, reorderThreshold: 20, batchNumber: "EC759W", expiryDate: isoDaysFromNow(400), status: "in_stock", samplePriceInr: 6 },
          { catalogueId: "med-warf-5", stockQty: 24, reorderThreshold: 10, batchNumber: "WF508W", expiryDate: isoDaysFromNow(260), status: "in_stock", samplePriceInr: 78 },
          { catalogueId: "med-glycomet-500", stockQty: 35, reorderThreshold: 15, batchNumber: "GL511W", expiryDate: isoDaysFromNow(30), status: "expiring_soon", samplePriceInr: 44 },
        ],
      },
      {
        id: "ph-healthkart-hsr", name: "VedaHealth Diagnostics & Pharmacy — HSR (Demo)", neighborhood: "Sector 2, HSR Layout", city: "Bengaluru", address: "27th Main Road, Sector 2, HSR Layout, Bengaluru 560102", distanceKmDemo: 4.6, operatingHours: "7:00 AM – 10:30 PM", isOpen24x7: false, phone: "+91 80 4911 2300", licenseDemoCode: "KA-BNG-DEMO-55281", leadPharmacist: "Neha Bhat, B.Pharm", ratingDemo: 4.7, homeDelivery: true,
        inventory: [
          { catalogueId: "med-dolo-500", stockQty: 48, reorderThreshold: 15, batchNumber: "DL530H", expiryDate: isoDaysFromNow(370), status: "in_stock", samplePriceInr: 16 },
          { catalogueId: "med-calpol-500", stockQty: 14, reorderThreshold: 15, batchNumber: "CP510H", expiryDate: isoDaysFromNow(260), status: "low_stock", samplePriceInr: 15 },
          { catalogueId: "med-thyronorm-50", stockQty: 16, reorderThreshold: 10, batchNumber: "TN507H", expiryDate: isoDaysFromNow(350), status: "in_stock", samplePriceInr: 185 },
          { catalogueId: "med-shelcal-500", stockQty: 27, reorderThreshold: 12, batchNumber: "SH509H", expiryDate: isoDaysFromNow(290), status: "in_stock", samplePriceInr: 138 },
          { catalogueId: "med-atorva-10", stockQty: 21, reorderThreshold: 12, batchNumber: "AT112H", expiryDate: isoDaysFromNow(230), status: "in_stock", samplePriceInr: 96 },
        ],
      },
    ];
  }

  global.MedGuardData = global.MedGuardData || {};
  global.MedGuardData.buildSeedPharmacies = buildSeedPharmacies;
})(window);
