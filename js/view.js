function pegar(id) {
  return document.getElementById(id);
}

function dataBr(data) {
  return data.split("-").reverse().join("/");
}

function porcentagem(numero) {
  return numero.toFixed(1).replace(".", ",") + "%";
}

function tabela(colunas, linhas) {
  let html = "<table><tr>";

  for (const coluna of colunas) {
    html += `<th>${coluna}</th>`;
  }
  html += "</tr>";

  for (const linha of linhas) {
    html += "<tr>";
    for (const celula of linha) {
      html += `<td>${celula}</td>`;
    }
    html += "</tr>";
  }

  return html + "</table>";
}


function mostrarErros(erros) {
  pegar("erros").innerHTML = erros.map(erro => `<p class="erro">${erro}</p>`).join("");
}

function mostrarResumo(resumo) {
  let html = "";
  for (const nome in resumo) {
    html += `<div class="cartao">${nome}<b>${brl(resumo[nome] / 100)}</b></div>`;
  }
  pegar("resumo").innerHTML = html;
}

function mostrarConciliacao(conciliacao) {
  const linhas = conciliacao.map(linha => [
    dataBr(linha.data),
    brl(linha.previsto / 100),
    brl(linha.recebido / 100),
    linha.status === "Divergente" ? brl(linha.diferenca / 100) : "",
    `<b class="${linha.status}">${linha.status}</b>`
  ]);

  pegar("conciliacao").innerHTML = tabela(
    ["Data", "Previsto", "Recebido", "Diferença", "Situação"],
    linhas
  );
}

function mostrarAgenda(agenda) {
  const linhas = agenda.map(recebivel => [
    dataBr(recebivel.venda),
    recebivel.modalidade,
    recebivel.parcela,
    brl(recebivel.bruto / 100),
    recebivel.percentual.toLocaleString("pt-BR") + "%",
    brl(recebivel.taxa / 100),
    brl(recebivel.liquido / 100),
    dataBr(recebivel.cai)
  ]);

  pegar("agenda").innerHTML = tabela(
    ["Venda", "Modalidade", "Parcela", "Bruto", "Taxa", "Valor da taxa", "Líquido", "Cai em"],
    linhas
  );
}

function mostrarExtrato(extrato) {
  const linhas = extrato.map(lancamento => [
    dataBr(lancamento.data),
    lancamento.historico,
    brl(lancamento.valor / 100),
    lancamento.tipo
  ]);

  pegar("extrato").innerHTML = tabela(["Data", "Histórico", "Valor", "Tipo"], linhas);
}


function campo(rotulo, classe, valor) {
  return `<label>${rotulo} <input class="${classe}" value="${valor}"></label>`;
}

function mostrarCanais(canais) {
  let html = "";

  canais.forEach((canal, i) => {
    html += `
      <div class="canal">
        ${campo("Canal:", "nome", canal.nome)}
        ${campo("Preço (R$):", "preco", canal.preco)}
        ${campo("Embalagem (R$):", "embalagem", canal.embalagem)}
        ${campo("Volume no mês:", "volume", canal.volume)}
        ${campo("Itens por pedido:", "itens", canal.itens)}
        <p>Taxas em % (nome = %):</p>
        <textarea class="percentuais" rows="3">${canal.percentuais}</textarea>
        <p>Taxas fixas por pedido (nome = R$):</p>
        <textarea class="fixas" rows="2">${canal.fixas}</textarea>
        <button onclick="removerCanal(${i})">Remover canal</button>
      </div>`;
  });

  pegar("canais").innerHTML = html;
}

function mostrarAlertas(alertas) {
  if (alertas.length === 0) {
    pegar("alertas").innerHTML = `<p class="ok">Tudo certo: nenhum alerta.</p>`;
    return;
  }

  pegar("alertas").innerHTML = alertas.map(alerta => `<p class="alerta">⚠ ${alerta}</p>`).join("");
}

function mostrarResultado(resultado) {
  const linhas = resultado.canais.map(canal => [
    canal.nome,
    brl(canal.preco),
    brl(canal.custo),
    brl(canal.sobra),
    porcentagem(canal.margem),
    canal.volume,
    brl(canal.sobra * canal.volume)
  ]);

  pegar("resultado").innerHTML =
    tabela(["Canal", "Preço", "Custo", "Sobra por venda", "Sobra %", "Volume", "Sobra no mês"], linhas) +
    `<p>
      Sobra dos canais: <b>${brl(resultado.contribuicao)}</b><br>
      Custos fixos: <b>${brl(resultado.custosFixos)}</b><br>
      Resultado do mês: <b>${brl(resultado.resultado)}</b>
      (pró-labore desejado: ${brl(resultado.proLabore)})
    </p>`;
}

function mostrarRaioX(canais) {
  let html = "<h3>De cada R$ 1,00 vendido, para onde vai?</h3>";

  for (const canal of canais) {
    const partes = [["Custo do produto", canal.custo]];

    for (const taxa of canal.taxas) {
      partes.push([taxa.nome, taxa.valor]);
    }
    if (canal.taxaFixa > 0) {
      partes.push(["Taxas fixas", canal.taxaFixa]);
    }
    partes.push(["<b>Sobra</b>", canal.sobra]);

    const linhas = partes.map(([nome, valor]) => [nome, brl(valor / canal.preco)]);
    html += `<p><b>${canal.nome}</b></p>` + tabela(["Vai para", "De R$ 1,00"], linhas);
  }

  pegar("raio-x").innerHTML = html;
}

function mostrarComparacao(original, atual) {
  if (!original) {
    pegar("comparacao").innerHTML = "";
    return;
  }

  const linhas = atual.canais.map((canal, i) => [
    canal.nome,
    original.canais[i] ? brl(original.canais[i].sobra) : "-",
    brl(canal.sobra)
  ]);
  linhas.push(["<b>Resultado do mês</b>", brl(original.resultado), brl(atual.resultado)]);

  pegar("comparacao").innerHTML = tabela(["", "Original", "Simulado"], linhas);
}

function mostrarOpcoesDeCanal(canais, escolhido) {
  pegar("preco-canal").innerHTML = canais.map((canal, i) =>
    `<option value="${i}" ${i === escolhido ? "selected" : ""}>${canal.nome}</option>`
  ).join("");
}

function mostrarPreco(preco) {
  if (preco > 0) {
    pegar("preco-resultado").innerHTML = `Preço necessário: <b>${brl(preco)}</b>`;
  } else {
    pegar("preco-resultado").innerHTML = `<span class="erro">Não dá pra calcular.</span>`;
  }
}

function trocarAba(abaConciliacao) {
  pegar("tela-conciliacao").classList.toggle("escondido", !abaConciliacao);
  pegar("tela-calculadora").classList.toggle("escondido", abaConciliacao);
  pegar("aba-conciliacao").classList.toggle("ativa", abaConciliacao);
  pegar("aba-calculadora").classList.toggle("ativa", !abaConciliacao);
}