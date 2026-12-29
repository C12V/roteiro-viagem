(function () {
  "use strict";

  const BASE_ITEMS = [
    { name: "Documento com foto / RG", scale: "fixed" },
    { name: "Carregador de celular e cabo", scale: "fixed" },
    { name: "Escova e pasta de dente", scale: "fixed" },
    { name: "Desodorante", scale: "fixed" },
    { name: "Remédio de uso contínuo", scale: "fixed" },
    { name: "Roupas íntimas", scale: "days" },
    { name: "Pares de meia", scale: "days" },
    { name: "Camisetas", scale: "days" }
  ];

  const CLIMATE_ITEMS = {
    praia: [
      { name: "Protetor solar FPS 50", scale: "fixed" },
      { name: "Óculos de sol", scale: "fixed" },
      { name: "Chinelos", scale: "fixed" },
      { name: "Roupas de banho", scale: "halfDays" },
      { name: "Toalha de praia", scale: "fixed" },
      { name: "Boné ou chapéu", scale: "fixed" }
    ],
    frio: [
      { name: "Casaco pesado", scale: "fixed" },
      { name: "Segunda pele térmica", scale: "halfDays" },
      { name: "Cachecol e luvas", scale: "fixed" },
      { name: "Gorro", scale: "fixed" },
      { name: "Calças quentes", scale: "halfDays" },
      { name: "Hidratante labial", scale: "fixed" }
    ],
    cidade: [
      { name: "Tênis confortável", scale: "fixed" },
      { name: "Mochila pequena de passeio", scale: "fixed" },
      { name: "Guarda-chuva compacto", scale: "fixed" },
      { name: "Calças leves", scale: "halfDays" },
      { name: "Jaqueta corta-vento", scale: "fixed" }
    ],
    trabalho: [
      { name: "Notebook e carregador", scale: "fixed" },
      { name: "Adaptador de tomada", scale: "fixed" },
      { name: "Camisas sociais", scale: "days" },
      { name: "Calça social", scale: "halfDays" },
      { name: "Sapato fechado", scale: "fixed" },
      { name: "Crachá / cartões", scale: "fixed" }
    ]
  };

  function calcQty(scale, days) {
    const safeDays = Math.max(1, Math.min(30, Number(days) || 1));
    if (scale === "days") return safeDays;
    if (scale === "halfDays") return Math.max(1, Math.ceil(safeDays / 2));
    return 1;
  }

  function generatePackingList(climate, days) {
    const group = CLIMATE_ITEMS[climate] || CLIMATE_ITEMS.cidade;
    const raw = BASE_ITEMS.concat(group);
    return raw.map(function (entry, idx) {
      return {
        id: "pk-" + idx + "-" + Date.now().toString(36),
        label: entry.name,
        qty: calcQty(entry.scale, days),
        checked: false
      };
    });
  }

  window.PackingRules = {
    generatePackingList: generatePackingList
  };
})();
