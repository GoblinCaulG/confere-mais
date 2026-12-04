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

function buscarTaxa(taxas, venda) {
  return taxas.find(taxa =>
    taxa.modalidade === venda.modalidade &&
    taxa.inicio <= venda.data &&
    (taxa.fim === "" || venda.data <= taxa.fim)
  );
}

function calcularTaxa(bruto, percentual) {
  const pontos = Math.round(percentual * 100);
  return Math.floor((bruto * pontos + 5000) / 10000);
}

function dataDoRepasse(venda, taxa, parcela, feriados) {
  const dias = taxa.prazo * parcela;

  if (taxa.tipoPrazo === "DIAS_UTEIS") {
    return somarDiasUteis(venda.data, dias, feriados);
  }

  return proximoDiaUtil(somarDias(venda.data, dias), feriados);
}

function gerarAgenda(dados) {
  const agenda = [];

  for (const venda of dados.vendas) {
    const taxa = buscarTaxa(dados.taxas, venda);
    if (!taxa) {
      throw new Error(`Não há taxa para ${venda.modalidade} em ${venda.data}`);
    }

    const valorParcela = Math.floor(venda.bruto / venda.parcelas);
    const sobra = venda.bruto - valorParcela * venda.parcelas;

    for (let n = 1; n <= venda.parcelas; n++) {
      const bruto = n === 1 ? valorParcela + sobra : valorParcela;
      const valorTaxa = calcularTaxa(bruto, taxa.percentual);

      agenda.push({
        venda: venda.data,
        modalidade: venda.modalidade,
        parcela: `${n}/${venda.parcelas}`,
        cai: dataDoRepasse(venda, taxa, n, dados.feriados),
        bruto: bruto,
        percentual: taxa.percentual,
        taxa: valorTaxa,
        liquido: bruto - valorTaxa
      });
    }
  }

  return agenda;
}


