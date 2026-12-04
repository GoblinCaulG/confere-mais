function paraCentavos(texto) {
  return Math.round(parseFloat(texto) * 100);
}
function formatarReais(centavos) {
  return (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function criarData(dataIso) {
  const [ano, mes, dia] = dataIso.split("-").map(Number);
  return new Date(Date.UTC(ano, mes - 1, dia));
}

function paraIso(data) {
  return data.toISOString().slice(0, 10);
}