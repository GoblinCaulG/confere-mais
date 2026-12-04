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

let canais = [
  {
    nome: "Balcão",
    preco: "22,00",
    embalagem: "0,30",
    volume: "600",
    itens: "1",
    percentuais: "Imposto = 6\nCartão ou Pix = 2,5",
    fixas: ""
  },
  {
    nome: "Aplicativo PedeJá",
    preco: "24,00",
    embalagem: "1,50",
    volume: "900",
    itens: "1",
    percentuais: "Imposto = 6\nComissão = 27\nPagamento online = 3,2",
    fixas: "Entrega Grátis = 2,50"
  }
];

let cenarioOriginal = null;

function numero(texto) {
  const limpo = String(texto).replace(/\./g, "").replace(",", ".");
  return parseFloat(limpo) || 0;
}

function lerLista(texto) {
  return texto
    .split("\n")
    .filter(linha => linha.includes("="))
    .map(linha => {
      const [nome, valor] = linha.split("=");
      return { nome: nome.trim(), valor: numero(valor) };
    });
}

function lerTela() {
  const caixas = document.querySelectorAll(".canal");

  return {
    ficha: pegar("ficha").value,
    fixos: pegar("custos-fixos").value,
    proLabore: pegar("pro-labore").value,
    margem: pegar("margem-minima").value,
    canais: Array.from(caixas).map(caixa => ({
      nome: caixa.querySelector(".nome").value,
      preco: caixa.querySelector(".preco").value,
      embalagem: caixa.querySelector(".embalagem").value,
      volume: caixa.querySelector(".volume").value,
      itens: caixa.querySelector(".itens").value,
      percentuais: caixa.querySelector(".percentuais").value,
      fixas: caixa.querySelector(".fixas").value
    }))
  };
}

function converterTela(tela) {
  return {
    ficha: lerLista(tela.ficha),
    fixos: lerLista(tela.fixos),
    proLabore: numero(tela.proLabore),
    margemMinima: numero(tela.margem),
    canais: tela.canais.map(canal => ({
      nome: canal.nome,
      preco: numero(canal.preco),
      embalagem: numero(canal.embalagem),
      volume: numero(canal.volume),
      itens: numero(canal.itens) || 1,
      percentuais: lerLista(canal.percentuais),
      fixas: lerLista(canal.fixas)
    }))
  };
}

function atualizar() {
  const tela = lerTela();
  canais = tela.canais;

  const dados = converterTela(tela);
  const resultado = calcularMes(dados);

  mostrarAlertas(resultado.alertas);
  mostrarResultado(resultado);
  mostrarRaioX(resultado.canais);

  if (cenarioOriginal) {
    mostrarComparacao(calcularMes(converterTela(cenarioOriginal)), resultado);
  } else {
    mostrarComparacao(null, resultado);
  }

  if (dados.canais.length === 0) return;

  const escolhido = Math.min(Number(pegar("preco-canal").value) || 0, dados.canais.length - 1);
  mostrarOpcoesDeCanal(dados.canais, escolhido);

  const alvo = numero(pegar("preco-alvo").value);
  mostrarPreco(precoNecessario(dados.ficha, dados.canais[escolhido], alvo));
}

function novoCanal() {
  canais = lerTela().canais;
  canais.push({
    nome: "Novo canal",
    preco: "0,00",
    embalagem: "0,00",
    volume: "0",
    itens: "1",
    percentuais: "Imposto = 6",
    fixas: ""
  });
  mostrarCanais(canais);
  atualizar();
}

function removerCanal(indice) {
  canais = lerTela().canais;
  canais.splice(indice, 1);
  mostrarCanais(canais);
  atualizar();
}

function guardarOriginal() {
  cenarioOriginal = lerTela();
  atualizar();
}

function voltarAoOriginal() {
  if (!cenarioOriginal) return;

  pegar("ficha").value = cenarioOriginal.ficha;
  pegar("custos-fixos").value = cenarioOriginal.fixos;
  pegar("pro-labore").value = cenarioOriginal.proLabore;
  pegar("margem-minima").value = cenarioOriginal.margem;

  mostrarCanais(cenarioOriginal.canais);
  atualizar();
}


document.addEventListener("DOMContentLoaded", () => {
  pegar("aba-conciliacao").onclick = () => trocarAba(true);
  pegar("aba-calculadora").onclick = () => trocarAba(false);

  pegar("arquivos").onchange = carregarArquivos;
  pegar("botao-conferir").onclick = conferir;

  pegar("tela-calculadora").oninput = atualizar;
  pegar("botao-novo-canal").onclick = novoCanal;
  pegar("botao-guardar").onclick = guardarOriginal;
  pegar("botao-voltar").onclick = voltarAoOriginal;

  mostrarCanais(canais);
  atualizar();
});