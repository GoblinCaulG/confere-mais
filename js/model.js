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



const TOLERANCIA = 5;

function conciliar(agenda, extrato, hoje) {
  const porData = {};

  function linhaDaData(data) {
    if (!porData[data]) {
      porData[data] = { data: data, previsto: 0, recebido: 0 };
    }
    return porData[data];
  }

  for (const recebivel of agenda) {
    linhaDaData(recebivel.cai).previsto += recebivel.liquido;
  }

  for (const lancamento of extrato) {
    if (lancamento.tipo === "Repasse") {
      linhaDaData(lancamento.data).recebido += lancamento.valor;
    }
  }

  const linhas = Object.values(porData).sort((a, b) => a.data.localeCompare(b.data));

  for (const linha of linhas) {
    linha.diferenca = linha.recebido - linha.previsto;

    if (linha.recebido === 0) {
      linha.status = linha.data > hoje ? "Pendente" : "Atrasado";
    } else if (Math.abs(linha.diferenca) <= TOLERANCIA) {
      linha.status = "Conciliado";
    } else {
      linha.status = "Divergente";
    }
  }

  return linhas;
}

function resumir(dados, agenda, conciliacao) {
  const comStatus = status => conciliacao.filter(linha => linha.status === status);
  const doTipo = tipo => dados.extrato.filter(lancamento => lancamento.tipo === tipo);

  return {
    "Total vendido": soma(dados.vendas, venda => venda.bruto),
    "Recebido da maquininha": soma(doTipo("Repasse"), l => l.valor),
    "Taxas descontadas": soma(agenda, recebivel => recebivel.taxa),
    "Aluguel da maquininha": -soma(doTipo("Tarifa"), l => l.valor),
    "A receber": soma(comStatus("Pendente"), linha => linha.previsto),
    "Atrasado": soma(comStatus("Atrasado"), linha => linha.previsto),
    "Divergente": soma(comStatus("Divergente"), linha => Math.abs(linha.diferenca))
  };
}






function analisarCanal(ficha, canal) {
  const custo = soma(ficha, item => item.valor) + canal.embalagem;

  const taxas = canal.percentuais.map(taxa => ({
    nome: taxa.nome,
    valor: canal.preco * taxa.valor / 100
  }));

  const taxaFixa = soma(canal.fixas, taxa => taxa.valor) / canal.itens;
  const sobra = canal.preco - soma(taxas, taxa => taxa.valor) - taxaFixa - custo;

  return {
    ...canal,
    custo: custo,
    taxas: taxas,
    taxaFixa: taxaFixa,
    sobra: sobra,
    margem: sobra / canal.preco * 100
  };
}

function calcularMes(dados) {
  const canais = dados.canais.map(canal => analisarCanal(dados.ficha, canal));
  const contribuicao = soma(canais, canal => canal.sobra * canal.volume);
  const custosFixos = soma(dados.fixos, custo => custo.valor);
  const resultado = contribuicao - custosFixos;
  const alertas = [];

  for (const canal of canais) {
    if (canal.sobra < 0) {
      alertas.push(`${canal.nome}: cada venda dá prejuízo.`);
    } else if (canal.margem < dados.margemMinima) {
      const margem = canal.margem.toFixed(1).replace(".", ",");
      alertas.push(`${canal.nome}: margem de ${margem}%, abaixo do mínimo de ${dados.margemMinima}%.`);
    }
  }

  if (resultado < dados.proLabore) {
    alertas.push(`Resultado do mês está ${brl(dados.proLabore - resultado)} abaixo do pró-labore.`);
  }

  return {
    canais: canais,
    contribuicao: contribuicao,
    custosFixos: custosFixos,
    resultado: resultado,
    proLabore: dados.proLabore,
    alertas: alertas
  };
}

function precoNecessario(ficha, canal, alvo) {
  const analise = analisarCanal(ficha, canal);
  const percentualTotal = soma(canal.percentuais, taxa => taxa.valor) / 100;
  return (alvo + analise.taxaFixa + analise.custo) / (1 - percentualTotal);
}

