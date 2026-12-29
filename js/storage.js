(function () {
  "use strict";

  const STORAGE_KEY = "roteiro_viagem_v1";
  const MAX_IMPORT_BYTES = 1024 * 1024;
  const VALID_CLIMATES = new Set(["cidade", "praia", "frio", "trabalho"]);
  const VALID_CATEGORIES = new Set(["Transporte", "Hospedagem", "Alimentação", "Passeio"]);

  function normalizeCategory(cat) {
    if (cat === "Alimentacao") return "Alimentação";
    return VALID_CATEGORIES.has(cat) ? cat : "Passeio";
  }

  function sanitizeText(value, maxLen) {
    if (typeof value !== "string") return "";
    return value.trim().slice(0, maxLen);
  }

  function validateTrip(raw) {
    if (!raw || typeof raw !== "object") return null;
    const title = sanitizeText(raw.title, 80);
    if (!title) return null;
    const climate = VALID_CLIMATES.has(raw.climate) ? raw.climate : "cidade";
    const days = Math.max(1, Math.min(30, Math.floor(Number(raw.days) || 1)));
    const budgetLimit = Math.max(0, Number(raw.budgetLimit) || 0);
    const id = sanitizeText(raw.id, 60) || "trip-" + Date.now().toString(36);

    const activities = Array.isArray(raw.activities)
      ? raw.activities.map(function (a) {
          if (!a || typeof a !== "object") return null;
          const actTitle = sanitizeText(a.title, 100);
          if (!actTitle) return null;
          return {
            id: sanitizeText(a.id, 60) || "act-" + Math.random().toString(36).slice(2, 8),
            day: Math.max(1, Math.min(30, Math.floor(Number(a.day) || 1))),
            time: /^\d{2}:\d{2}$/.test(a.time || "") ? a.time : "09:00",
            category: normalizeCategory(a.category),
            title: actTitle,
            address: sanitizeText(a.address, 120),
            cost: Math.max(0, Number(a.cost) || 0)
          };
        }).filter(Boolean)
      : [];

    const packing = Array.isArray(raw.packing)
      ? raw.packing.map(function (p) {
          if (!p || typeof p !== "object") return null;
          const label = sanitizeText(p.label, 80);
          if (!label) return null;
          return {
            id: sanitizeText(p.id, 60) || "pk-" + Math.random().toString(36).slice(2, 8),
            label: label,
            qty: Math.max(1, Math.min(99, Math.floor(Number(p.qty) || 1))),
            checked: Boolean(p.checked)
          };
        }).filter(Boolean)
      : [];

    return {
      id: id,
      title: title,
      climate: climate,
      days: days,
      budgetLimit: budgetLimit,
      activities: activities,
      packing: packing
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const samples = window.TripPresets.buildSampleTrips();
        return { activeId: samples[0].id, trips: samples };
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.trips)) {
        const samples = window.TripPresets.buildSampleTrips();
        return { activeId: samples[0].id, trips: samples };
      }
      const trips = parsed.trips.map(validateTrip).filter(Boolean);
      if (trips.length === 0) {
        const samples = window.TripPresets.buildSampleTrips();
        return { activeId: samples[0].id, trips: samples };
      }
      const activeId = trips.some(function (t) { return t.id === parsed.activeId; })
        ? parsed.activeId
        : trips[0].id;
      return { activeId: activeId, trips: trips };
    } catch (_err) {
      const samples = window.TripPresets.buildSampleTrips();
      return { activeId: samples[0].id, trips: samples };
    }
  }

  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function parseImportJson(text) {
    if (typeof text !== "string" || text.length > MAX_IMPORT_BYTES) {
      throw new Error("Arquivo excede o limite de 1 MB.");
    }
    const parsed = JSON.parse(text);
    if (!parsed || !Array.isArray(parsed.trips)) {
      throw new Error("Formato JSON inválido.");
    }
    const trips = parsed.trips.map(validateTrip).filter(Boolean);
    if (trips.length === 0) {
      throw new Error("Nenhum roteiro válido encontrado.");
    }
    return { activeId: trips[0].id, trips: trips };
  }

  window.TripStorage = {
    loadState: loadState,
    saveState: saveState,
    parseImportJson: parseImportJson,
    MAX_IMPORT_BYTES: MAX_IMPORT_BYTES
  };
})();
