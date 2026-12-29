(function () {
  "use strict";

  function buildSampleTrips() {
    const packing = window.PackingRules.generatePackingList("cidade", 3);
    return [
      {
        id: "trip-florianopolis-exemplo",
        title: "Florianópolis - Fim de Semana",
        climate: "cidade",
        days: 3,
        budgetLimit: 1800,
        activities: [
          {
            id: "act-1",
            day: 1,
            time: "10:00",
            category: "Transporte",
            title: "Chegada e retirada do carro",
            address: "Aeroporto Hercílio Luz",
            cost: 320
          },
          {
            id: "act-2",
            day: 1,
            time: "13:00",
            category: "Alimentação",
            title: "Almoço no Mercado Público",
            address: "Centro, Florianópolis",
            cost: 110
          },
          {
            id: "act-3",
            day: 1,
            time: "15:00",
            category: "Hospedagem",
            title: "Check-in na pousada",
            address: "Lagoa da Conceição",
            cost: 680
          },
          {
            id: "act-4",
            day: 2,
            time: "09:30",
            category: "Passeio",
            title: "Trilha leve na Lagoinha do Leste",
            address: "Sul da Ilha",
            cost: 0
          },
          {
            id: "act-5",
            day: 2,
            time: "19:30",
            category: "Alimentação",
            title: "Jantar com frutos do mar",
            address: "Ribeirão da Ilha",
            cost: 185
          },
          {
            id: "act-6",
            day: 3,
            time: "11:00",
            category: "Passeio",
            title: "Passeio pelo centrinho de Santo Antônio",
            address: "Santo Antônio de Lisboa",
            cost: 45
          }
        ],
        packing: packing
      }
    ];
  }

  window.TripPresets = {
    buildSampleTrips: buildSampleTrips
  };
})();
