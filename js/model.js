function soma(lista, pegarValor) {
  return lista.reduce((total, item) => total + pegarValor(item), 0);
}

function brl(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function centavos(texto) {
  return Math.round(parseFloat(texto) * 100);
}


function criarData(dia) {
  return new Date(dia + "T00:00:00Z");
}

function paraTexto(data) {
  return data.toISOString().slice(0, 10);
}

function dataValida(texto) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  if (isNaN(criarData(texto))) return false;
  return paraTexto(criarData(texto)) === texto;
}

function somarDias(dia, quantidade) {
  const data = criarData(dia);
  data.setUTCDate(data.getUTCDate() + quantidade);
  return paraTexto(data);
}

function ehDiaUtil(dia, feriados) {
  const diaDaSemana = criarData(dia).getUTCDay();
  const fimDeSemana = diaDaSemana === 0 || diaDaSemana === 6;
  return !fimDeSemana && !feriados.includes(dia);
}

function proximoDiaUtil(dia, feriados) {
  while (!ehDiaUtil(dia, feriados)) {
    dia = somarDias(dia, 1);
  }
  return dia;
}

function somarDiasUteis(dia, quantidade, feriados) {
  while (quantidade > 0) {
    dia = somarDias(dia, 1);
    if (ehDiaUtil(dia, feriados)) {
      quantidade--;
    }
  }
  return dia;
}