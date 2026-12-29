(function () {
  "use strict";

  const CATEGORIES = ["Transporte", "Hospedagem", "Alimentação", "Passeio"];
  const CLIMATE_LABELS = {
    cidade: "Cidade",
    praia: "Praia",
    frio: "Frio",
    trabalho: "Trabalho"
  };

  let state = window.TripStorage.loadState();

  function formatBRL(value) {
    return (Number(value) || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () {
      el.classList.remove("show");
    }, 2200);
  }

  function getActiveTrip() {
    return state.trips.find(function (t) { return t.id === state.activeId; }) || state.trips[0];
  }

  function persistAndRender() {
    window.TripStorage.saveState(state);
    render();
  }

  function renderTripList() {
    const list = document.getElementById("trip-list");
    const active = getActiveTrip();
    const nodes = state.trips.map(function (trip) {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "trip-item" + (trip.id === active.id ? " active" : "");

      const title = document.createElement("span");
      title.className = "trip-item-title";
      title.textContent = trip.title;

      const meta = document.createElement("span");
      meta.className = "trip-item-meta";
      meta.textContent = trip.days + " dia(s) · " + (CLIMATE_LABELS[trip.climate] || "Cidade");

      btn.appendChild(title);
      btn.appendChild(meta);
      btn.addEventListener("click", function () {
        state.activeId = trip.id;
        persistAndRender();
      });
      li.appendChild(btn);
      return li;
    });
    list.replaceChildren.apply(list, nodes);
  }

  function renderBudget(trip) {
    const totals = { Transporte: 0, Hospedagem: 0, "Alimentação": 0, Passeio: 0 };
    let total = 0;
    trip.activities.forEach(function (act) {
      const c = Number(act.cost) || 0;
      total += c;
      totals[act.category] = (totals[act.category] || 0) + c;
    });

    const limit = Number(trip.budgetLimit) || 0;
    const remaining = limit - total;
    const pct = limit > 0 ? Math.min(100, (total / limit) * 100) : (total > 0 ? 100 : 0);

    document.getElementById("budget-total").textContent = formatBRL(total);
    document.getElementById("budget-limit").textContent = formatBRL(limit);
    document.getElementById("budget-remaining").textContent = formatBRL(remaining);

    const bar = document.getElementById("budget-bar");
    bar.style.width = pct.toFixed(1) + "%";
    bar.classList.toggle("over", total > limit && limit > 0);

    const catContainer = document.getElementById("category-bars");
    const boxes = CATEGORIES.map(function (cat) {
      const div = document.createElement("span");
      div.className = "cat-item";
      const lbl = document.createElement("span");
      lbl.textContent = cat + ":";
      const val = document.createElement("strong");
      val.textContent = formatBRL(totals[cat] || 0);
      div.appendChild(lbl);
      div.appendChild(val);
      return div;
    });
    catContainer.replaceChildren.apply(catContainer, boxes);
  }

  function renderDays(trip) {
    const container = document.getElementById("days-container");
    const grouped = new Map();
    for (let d = 1; d <= trip.days; d++) {
      grouped.set(d, []);
    }
    trip.activities.forEach(function (act) {
      const dayNum = Math.max(1, act.day);
      if (!grouped.has(dayNum)) grouped.set(dayNum, []);
      grouped.get(dayNum).push(act);
    });

    const dayNodes = Array.from(grouped.keys()).sort(function (a, b) { return a - b; }).map(function (dayNum) {
      const items = grouped.get(dayNum).slice().sort(function (a, b) {
        return a.time.localeCompare(b.time);
      });
      const dayTotal = items.reduce(function (sum, item) { return sum + (Number(item.cost) || 0); }, 0);

      const card = document.createElement("article");
      card.className = "day-section";

      const head = document.createElement("div");
      head.className = "day-head";
      const h3 = document.createElement("h3");
      h3.textContent = "Dia " + dayNum;
      const sumEl = document.createElement("span");
      sumEl.className = "muted";
      sumEl.textContent = "Subtotal: " + formatBRL(dayTotal);
      head.appendChild(h3);
      head.appendChild(sumEl);
      card.appendChild(head);

      if (items.length === 0) {
        const empty = document.createElement("p");
        empty.className = "muted";
        empty.textContent = "Nenhuma atividade cadastrada para este dia.";
        card.appendChild(empty);
        return card;
      }

      const ul = document.createElement("ul");
      ul.className = "day-list";
      items.forEach(function (act) {
        const li = document.createElement("li");
        li.className = "activity-row";

        const timeEl = document.createElement("div");
        timeEl.className = "act-time";
        timeEl.textContent = act.time;

        const info = document.createElement("div");
        const titleEl = document.createElement("div");
        titleEl.className = "act-title";
        titleEl.textContent = act.title;

        const metaEl = document.createElement("div");
        metaEl.className = "act-meta";
        const badge = document.createElement("span");
        badge.className = "act-badge";
        badge.textContent = act.category;
        metaEl.appendChild(badge);
        metaEl.appendChild(document.createTextNode(act.address || "Endereço não informado"));

        info.appendChild(titleEl);
        info.appendChild(metaEl);

        const costEl = document.createElement("div");
        costEl.className = "act-cost";
        costEl.textContent = formatBRL(act.cost);

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn btn-danger btn-small no-print";
        delBtn.textContent = "Remover";
        delBtn.addEventListener("click", function () {
          trip.activities = trip.activities.filter(function (a) { return a.id !== act.id; });
          persistAndRender();
        });

        li.appendChild(timeEl);
        li.appendChild(info);
        li.appendChild(costEl);
        li.appendChild(delBtn);
        ul.appendChild(li);
      });

      card.appendChild(ul);
      return card;
    });

    container.replaceChildren.apply(container, dayNodes);
  }

  function renderPacking(trip) {
    const list = document.getElementById("packing-list");
    const done = trip.packing.filter(function (p) { return p.checked; }).length;
    document.getElementById("packing-summary").textContent =
      done + " de " + trip.packing.length + " itens prontos · Clima: " + (CLIMATE_LABELS[trip.climate] || "Cidade");

    const nodes = trip.packing.map(function (item) {
      const li = document.createElement("li");
      li.className = "pack-item" + (item.checked ? " checked" : "");

      const lbl = document.createElement("label");
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = item.checked;
      cb.addEventListener("change", function () {
        item.checked = cb.checked;
        persistAndRender();
      });

      const span = document.createElement("span");
      span.textContent = item.qty > 1 ? item.qty + "x " + item.label : item.label;

      lbl.appendChild(cb);
      lbl.appendChild(span);

      const rm = document.createElement("button");
      rm.type = "button";
      rm.className = "btn btn-secondary btn-small no-print";
      rm.textContent = "x";
      rm.setAttribute("aria-label", "Remover item");
      rm.addEventListener("click", function () {
        trip.packing = trip.packing.filter(function (p) { return p.id !== item.id; });
        persistAndRender();
      });

      li.appendChild(lbl);
      li.appendChild(rm);
      return li;
    });

    list.replaceChildren.apply(list, nodes);
  }

  function render() {
    const trip = getActiveTrip();
    document.getElementById("active-trip-title").textContent = trip.title;
    document.getElementById("active-trip-meta").textContent =
      trip.days + " dia(s) · Clima: " + (CLIMATE_LABELS[trip.climate] || "Cidade");
    document.getElementById("active-climate-select").value = trip.climate;
    document.getElementById("act-day").max = String(Math.max(1, trip.days));

    renderTripList();
    renderBudget(trip);
    renderDays(trip);
    renderPacking(trip);
  }

  function bindEvents() {
    document.querySelectorAll(".tab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const target = btn.getAttribute("data-tab");
        document.querySelectorAll(".tab").forEach(function (t) {
          const active = t === btn;
          t.classList.toggle("active", active);
          t.setAttribute("aria-selected", active ? "true" : "false");
        });
        document.getElementById("panel-itinerary").classList.toggle("active", target === "itinerary");
        document.getElementById("panel-packing").classList.toggle("active", target === "packing");
      });
    });

    document.getElementById("btn-new-trip").addEventListener("click", function () {
      document.getElementById("trip-title").focus();
    });

    document.getElementById("form-trip").addEventListener("submit", function (e) {
      e.preventDefault();
      const title = document.getElementById("trip-title").value.trim();
      if (!title) return;
      const climate = document.getElementById("trip-climate").value;
      const days = Math.max(1, Math.min(30, parseInt(document.getElementById("trip-days").value, 10) || 3));
      const budgetLimit = Math.max(0, parseFloat(document.getElementById("trip-budget").value) || 0);
      const trip = {
        id: "trip-" + Date.now().toString(36),
        title: title,
        climate: climate,
        days: days,
        budgetLimit: budgetLimit,
        activities: [],
        packing: window.PackingRules.generatePackingList(climate, days)
      };
      state.trips.unshift(trip);
      state.activeId = trip.id;
      e.target.reset();
      document.getElementById("trip-days").value = "3";
      document.getElementById("trip-budget").value = "2500";
      persistAndRender();
      showToast("Roteiro criado.");
    });

    document.getElementById("active-climate-select").addEventListener("change", function (e) {
      const trip = getActiveTrip();
      trip.climate = e.target.value;
      persistAndRender();
    });

    document.getElementById("btn-delete-trip").addEventListener("click", function () {
      if (state.trips.length <= 1) {
        showToast("Mantenha ao menos um roteiro.");
        return;
      }
      const active = getActiveTrip();
      state.trips = state.trips.filter(function (t) { return t.id !== active.id; });
      state.activeId = state.trips[0].id;
      persistAndRender();
      showToast("Roteiro excluído.");
    });

    document.getElementById("form-activity").addEventListener("submit", function (e) {
      e.preventDefault();
      const trip = getActiveTrip();
      const title = document.getElementById("act-title").value.trim();
      if (!title) return;
      const day = Math.max(1, Math.min(30, parseInt(document.getElementById("act-day").value, 10) || 1));
      if (day > trip.days) trip.days = day;
      trip.activities.push({
        id: "act-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
        day: day,
        time: document.getElementById("act-time").value || "09:00",
        category: document.getElementById("act-category").value,
        title: title,
        address: document.getElementById("act-address").value.trim(),
        cost: Math.max(0, parseFloat(document.getElementById("act-cost").value) || 0)
      });
      e.target.reset();
      document.getElementById("act-day").value = String(day);
      document.getElementById("act-time").value = "09:00";
      document.getElementById("act-cost").value = "0";
      persistAndRender();
      showToast("Atividade adicionada.");
    });

    document.getElementById("btn-regenerate-pack").addEventListener("click", function () {
      const trip = getActiveTrip();
      trip.packing = window.PackingRules.generatePackingList(trip.climate, trip.days);
      persistAndRender();
      showToast("Checklist atualizado.");
    });

    document.getElementById("form-pack-item").addEventListener("submit", function (e) {
      e.preventDefault();
      const input = document.getElementById("pack-item-input");
      const label = input.value.trim();
      if (!label) return;
      getActiveTrip().packing.push({
        id: "pk-" + Date.now().toString(36),
        label: label,
        qty: 1,
        checked: false
      });
      input.value = "";
      persistAndRender();
    });

    document.getElementById("btn-print").addEventListener("click", function () {
      window.print();
    });

    document.getElementById("btn-export").addEventListener("click", function () {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "roteiros-viagem.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast("Backup exportado.");
    });

    document.getElementById("input-import").addEventListener("change", function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.size > window.TripStorage.MAX_IMPORT_BYTES) {
        showToast("Arquivo maior que 1 MB.");
        e.target.value = "";
        return;
      }
      const reader = new FileReader();
      reader.onload = function () {
        try {
          state = window.TripStorage.parseImportJson(String(reader.result || ""));
          persistAndRender();
          showToast("Backup importado.");
        } catch (err) {
          showToast(err.message || "Falha ao importar JSON.");
        }
        e.target.value = "";
      };
      reader.readAsText(file);
    });
  }

  bindEvents();
  render();
})();
