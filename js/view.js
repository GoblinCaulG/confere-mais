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