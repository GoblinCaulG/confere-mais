![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![GitHub](https://img.shields.io/badge/GitHub-Repository-black?style=for-the-badge&logo=github)
![Status](https://img.shields.io/badge/status-Concluído-brightgreen?style=for-the-badge)

# 💳 Confere+

O **Confere+** é um sistema web simples feito para o comerciante associado da **ACIP/CDL Patrocínio**. Ele resolve dois problemas do dia a dia:

- **Conferir cartão:** confere se a maquininha **PagFácil** pagou o que devia, comparando as vendas com o extrato do banco.
- **Preço por canal:** mostra quanto cada produto realmente deixa no bolso em cada canal de venda (balcão e aplicativo de delivery).

---

# 🧠 Objetivo

Ajudar o comerciante a tomar decisões com números claros, sem precisar entender de sistema:

- Saber o que já caiu, o que ainda vai cair e o que veio errado da maquininha
- Ver quanto a taxa da maquininha e o aluguel levam por mês
- Descobrir quanto sobra de cada venda em cada canal
- Simular mudanças de preço, volume ou taxa antes de decidir
- Calcular o preço necessário para ter a mesma sobra em outro canal

---

# 🏗️ Estrutura do Projeto

O projeto segue o padrão **MVC** (Model, View, Controller), separando as regras de negócio da tela:

```
confere-mais/
├── index.html
├── estilo.css
├── js/
│   ├── model.js
│   ├── view.js
│   └── controller.js
├── dados/
│   ├── vendas.csv
│   ├── extrato.csv
│   ├── taxas.csv
│   └── feriados.csv
└── README.md
```

## 📌 `model.js`

Todas as regras e cálculos. Não mexe na tela.

- `lerArquivos(textos, erros)`: lê e valida os 4 CSV
- `gerarAgenda(dados)`: monta a agenda de recebíveis
- `conciliar(agenda, extrato, hoje)`: compara o previsto com o recebido
- `resumir(dados, agenda, conciliacao)`: calcula os totais do resumo
- `calcularMes(dados)`: calcula o resultado do mês por canal
- `precoNecessario(ficha, canal, alvo)`: calcula o preço para uma sobra desejada

## 📌 `view.js`

Só mostra as informações na tela.

- `tabela(colunas, linhas)`: monta as tabelas HTML
- `mostrarResumo`, `mostrarConciliacao`, `mostrarAgenda`, `mostrarExtrato`
- `mostrarResultado`, `mostrarRaioX`, `mostrarComparacao`, `mostrarAlertas`

## 📌 `controller.js`

Liga a tela com as regras: lê os arquivos e os campos, chama o model e manda o resultado para a view.

- `carregarArquivos(evento)`: lê os CSV escolhidos
- `conferir()`: roda toda a conferência do cartão
- `atualizar()`: recalcula a calculadora sempre que algo é digitado
- `guardarOriginal()` / `voltarAoOriginal()`: simulação de cenários

---

# ⚙️ Funcionalidades

## 💳 Módulo 1: Conferir Cartão

- Importa os 4 arquivos CSV (vendas, extrato, taxas e feriados)
- Mostra mensagem clara quando uma linha do CSV está inválida
- Usa a **taxa vigente na data da venda**
- **Débito:** cai em D+1 dia útil
- **Crédito:** cai em D+30 dias corridos, empurrado para o próximo dia útil se cair em fim de semana ou feriado
- **Parcelado:** cada parcela cai em D+30×N; a 1ª parcela leva a sobra dos centavos
- Taxa calculada por parcela, arredondada com **meio centavo para cima**
- Classifica o extrato em **Repasse**, **Tarifa** (aluguel) e **Não é da maquininha**
- Status por data: ✅ **Conciliado**, ⏳ **Pendente**, ❌ **Divergente** e ⚠️ **Atrasado**
- Tolerância de R$ 0,05 na conciliação

## 🍔 Módulo 2: Preço por Canal

- Cadastro do produto com ficha técnica (custo de cada item)
- Cadastro de canais com preço, embalagem, volume, taxas em % e taxas fixas
- **Raio-x:** de cada R$ 1,00 vendido, quanto vai para custo, cada taxa e quanto sobra
- Resultado do mês: sobra dos canais − custos fixos
- **Alertas:** margem abaixo do mínimo, venda com prejuízo e resultado abaixo do pró-labore
- **Simulação:** compara o cenário original com o simulado
- **Preço necessário** para ter a sobra desejada em um canal

---

# 🧩 Como Instalar e Rodar

Não precisa instalar nada.

1. Clone o repositório:

```
git clone https://github.com/GoblinCaulG/confere-mais.git
```

2. Abra o arquivo `index.html` em qualquer navegador (Chrome, Edge ou Firefox)
3. Na aba **Conferir cartão**, selecione os 4 arquivos da pasta `dados` de uma vez, informe a data da conferência e clique em **Conferir**
4. Na aba **Preço por canal**, os dados de teste já vêm preenchidos; é só alterar os campos que o resultado atualiza na hora

---

# 🧪 Exemplo de Uso

Com os dados de teste e a data de conferência **13/10/2026**:

| Data | Previsto | Recebido | Situação |
|------|----------|----------|----------|
| 06/10/2026 | R$ 1.221,40 | R$ 1.221,40 | ✅ Conciliado |
| 09/10/2026 | R$ 842,89 | R$ 695,87 | ❌ Divergente (−R$ 147,02) |
| 13/10/2026 | R$ 3.626,37 | R$ 3.626,37 | ✅ Conciliado |
| 09/11/2026 | R$ 3.912,60 | R$ 0,00 | ⏳ Pendente |

Na calculadora, o X-Burguer deixa **R$ 11,73** no balcão e só **R$ 3,21** no aplicativo. Para sobrar o mesmo no app, o preço precisaria ser **R$ 37,35**.

---

# 🧠 Decisões Técnicas

- **HTML, CSS e JavaScript puro**, sem framework e sem servidor: roda só abrindo um arquivo, o que facilita para o comerciante e para a demonstração
- **Padrão MVC**, para separar as regras de negócio da tela e facilitar mudanças
- **Dinheiro em centavos inteiros no Módulo 1**, para evitar erros de arredondamento do JavaScript (ex.: `0.1 + 0.2`)
- **Precisão total no Módulo 2**, arredondando só na hora de mostrar
- **Datas em UTC**, para não ter problema de fuso horário
- Taxas e prazos vêm do `taxas.csv`, não ficam fixos no código
- Dados ficam só na memória do navegador, já que o volume é pequeno

---

# ⚙️ Tecnologias

- HTML5
- CSS3
- JavaScript
- Git
- GitHub

---

# 📭 O que Ficou de Fora

- Salvar os dados entre uma visita e outra (ao recarregar a página, é preciso carregar os arquivos de novo)
- Cadastro de mais de um produto na calculadora
- Testes automatizados

---

# 🚀 Melhorias Futuras

- Guardar o histórico das conferências (SQLite ou no próprio navegador)
- Testes automatizados com os critérios de aceite
- Exportar a conferência em PDF para o comerciante levar à PagFácil
- Cadastrar vários produtos e comparar o cardápio inteiro por canal

---

# 🎯 Objetivo do Projeto

Projeto desenvolvido como **desafio prático de desenvolvimento** para a ACIP/CDL Patrocínio, com foco em resolver problemas reais do comerciante com uma solução simples, clara e fácil de usar.