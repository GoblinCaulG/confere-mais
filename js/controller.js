const ARQUIVOS = ["vendas.csv", "extrato.csv", "taxas.csv", "feriados.csv"];
let textos = {};

function arquivosFaltando() {
  return ARQUIVOS.filter(nome => !textos[nome]);
}

async function carregarArquivos(evento) {
  textos = {};

  for (const arquivo of evento.target.files) {
    textos[arquivo.name.toLowerCase()] = await arquivo.text();
  }

  const faltam = arquivosFaltando();
  if (faltam.length > 0) {
    pegar("arquivos-status").innerHTML = `<span class="erro">Faltam: ${faltam.join(", ")}</span>`;
  } else {
    pegar("arquivos-status").innerHTML = "Arquivos carregados. Clique em Conferir.";
  }
}

function conferir() {
  const faltam = arquivosFaltando();
  if (faltam.length > 0) {
    mostrarErros([`Carregue: ${faltam.join(", ")}`]);
    return;
  }

  const erros = [];

  try {
    const dados = lerArquivos(textos, erros);
    const agenda = gerarAgenda(dados);
    const conciliacao = conciliar(agenda, dados.extrato, pegar("data-hoje").value);

    mostrarErros(erros);
    mostrarResumo(resumir(dados, agenda, conciliacao));
    mostrarConciliacao(conciliacao);
    mostrarAgenda(agenda);
    mostrarExtrato(dados.extrato);
  } catch (erro) {
    erros.push(erro.message);
    mostrarErros(erros);
  }
}