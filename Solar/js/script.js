// Referências dos elementos do DOM
const fileInputContainer = document.getElementById('FileInput');
const viewerContainer = document.getElementById('viewer');
const pdfFileInput = document.getElementById('pdfFile');
const pdfViewerDiv = document.getElementById('pdfViewer');

// Elementos para retornar as variáveis
const UniConsDisplay = document.getElementById('UniConsu');
const ValorContaDisplay = document.getElementById('BillValue');
const KwhInjet = document.getElementById('Injetado');
const PorcentagemDisplay = document.getElementById('PorcentagemInjetada');
const Economizado = document.getElementById('Saves');
const ValorGeracao = document.getElementById('Charges');
const Taxa = document.getElementById('Fee');
const KwhTotal = document.getElementById('KwhTotal');
const MesDisplay = document.getElementById('Mes');

// Configuração obrigatória do Worker do PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = 
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

function alternarTelas() {
  viewerContainer.style.display = 'flex';
  fileInputContainer.style.display = 'none';
}

pdfFileInput.addEventListener('change', function(e) {
  const file = e.target.files[0];

  if (file && file.type === 'application/pdf') {
    const fileReader = new FileReader();

    fileReader.onload = function() {
      const typedarray = new Uint8Array(this.result);
      extrairTextoPDF(typedarray);
      alternarTelas();
    };

    fileReader.readAsArrayBuffer(file);
  }
});

function parseFloatBR(valorStr) {
  if (!valorStr) return 0;
  const limpo = valorStr.replace(/\./g, '').replace(',', '.');
  return parseFloat(limpo) || 0;
}

function formatarMoeda(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatarPorcentagem(valor) {
  if (isNaN(valor) || !isFinite(valor)) return '0,00%';
  return valor.toFixed(2).replace('.', ',') + '%';
}

function extrairDadosConta(textoCompleto) {
  
  // 1. Unidade Consumidora
  const ucMatch = textoCompleto.match(/N\.º DA UNIDADE CONSUMIDORA\s+([\d\.\-]+)/i);
  const unidadeConsumidora = ucMatch ? ucMatch[1].trim() : 'Não encontrada';

  // Energia Elétrica da Concessionária (Quantidade e Preço Unitário)
  const energiaEletricaMatch = textoCompleto.match(/Energia Elétrica\s+kWh\s+([\d\.]+)\s+([\d\.\,]+)/i);
  const kwhEnergiaEletrica = energiaEletricaMatch ? energiaEletricaMatch[1] : "0";
  const precoUnitarioEnergiaEletrica = energiaEletricaMatch ? energiaEletricaMatch[2] : "0";

  // Mês Referente
  const mesMatch = textoCompleto.match(/Referente a[^\n]*?([A-Z]{3}\/\d{4})/i) ||
                  textoCompleto.match(/Maio\/2026|JAN\/\d{4}|FEV\/\d{4}|MAR\/\d{4}|ABR\/\d{4}|MAI\/\d{4}|JUN\/\d{4}|JUL\/\d{4}|AGO\/\d{4}|SET\/\d{4}|OUT\/\d{4}|NOV\/\d{4}|DEZ\/\d{4}/i);
  const mesReferencia = mesMatch ? (mesMatch[1] || mesMatch[0]) : 'Não encontrado';

  // 2. Valor da conta
  const valorContaMatch = textoCompleto.match(/Valor a pagar \(R\$\)\s+[\w\/]+\s+[\d\/]+\s+([\d\.\,]+)/i) || 
                          textoCompleto.match(/Total a pagar\s+[\d\-]*\s+[\d\.\-]*\s+[\d\/]*\s+R\$\s+([\d\.\,]+)/i);
  const valorConta = valorContaMatch ? valorContaMatch[1].trim() : 'Não encontrado';

  // 3. Energia SCEE ISENTA
  const sceeMatch = textoCompleto.match(/Energia SCEE ISENTA\s+kWh\s+([\d\.]+)\s+([\d\.\,]+)\s+([\d\.\,]+)\s+[\d\.\,]+\s+[\d\.\,]+\s+[\d\.\,]+\s+[\d\.\,]+\s+([\d\.\,]+)/i);

  const energiaSceeIsenta = {
    quantidade: sceeMatch ? sceeMatch[1] : "0",
    precoUnitario: sceeMatch ? sceeMatch[2] : "0",
    valor: sceeMatch ? sceeMatch[3] : "0",
    tarifaUnitaria: sceeMatch ? sceeMatch[4] : "0"
  };

  // 4. Energia Compensada GD II
  const gdiiMatch = textoCompleto.match(/Energia compensada GD II\s+kWh\s+([\d\.]+)\s+([\d\.\,]+)\s+(-?[\d\.\,]+)\s+[\d\.\,]+\s+[\d\.\,]+\s+[\d\.\,]+\s+[\d\.\,]+\s+([\d\.\,]+)/i);

  const energiaCompensadaGDII = {
    quantidade: gdiiMatch ? gdiiMatch[1] : "0",
    precoUnitario: gdiiMatch ? gdiiMatch[2] : "0",
    valor: gdiiMatch ? gdiiMatch[3].replace('-', '') : "0",
    tarifaUnitaria: gdiiMatch ? gdiiMatch[4] : "0"
  };

  // 5. Valor cobrado pela geração (SCEE - energia compensada)
  const valorScee = parseFloatBR(energiaSceeIsenta.valor);
  const valorGdii = Math.abs(parseFloatBR(energiaCompensadaGDII.valor));
  const valorCobradoGeracao = valorScee - valorGdii;

  // 6. Cálculo do Valor Economizado
  const precoEnergiaNum = parseFloatBR(precoUnitarioEnergiaEletrica);
  const qtdSceeNum = parseFloatBR(energiaSceeIsenta.quantidade);
  const valorEconomizadoCalculado = (precoEnergiaNum * qtdSceeNum) - valorCobradoGeracao;

  // 7. Quantos kWh de geração própria (Injetada)
  const kwhGeracaoPropria = energiaSceeIsenta.quantidade !== "0" 
    ? energiaSceeIsenta.quantidade 
    : energiaCompensadaGDII.quantidade;

  // 8. Quantos kWh totais da conta
  const kwhTotaisMatch = textoCompleto.match(/Energia kWh\s+\w+\s+[\d\.]+\s+[\d\.]+\s+\d+\s+([\d\.]+)/i);
  const kwhTotais = kwhTotaisMatch ? kwhTotaisMatch[1] : 'Não encontrado';

    // 9. Cálculo da Porcentagem entre Energia Injetada / Energia Elétrica Concessionária
  const kwhInjetadoNum = parseFloatBR(kwhGeracaoPropria);
  const kwhTotaisNum = parseFloatBR(kwhTotais);
  const porcentagemInjetadaCalculada = kwhInjetadoNum !== 0 ? (kwhInjetadoNum / kwhTotaisNum) * 100 : 0;

  // 10. Cálculo da taxa em Porcentagem
  const precoSceeNum = parseFloatBR(energiaSceeIsenta.precoUnitario);
  const precoGdiiNum = parseFloatBR(energiaCompensadaGDII.precoUnitario);
  const taxaCalculada = precoGdiiNum !== 0 ? (precoSceeNum / precoGdiiNum) : 0;

  return {
    unidadeConsumidora,
    mesReferencia,
    valorConta,
    energiaSceeIsenta,
    energiaCompensadaGDII,
    valorCobradoGeracao: formatarMoeda(valorCobradoGeracao),
    valorEconomizado: formatarMoeda(valorEconomizadoCalculado),
    kwhGeracaoPropria,
    porcentagemInjetada: formatarPorcentagem(porcentagemInjetadaCalculada),
    kwhTotais,
    taxa: formatarPorcentagem(taxaCalculada)
  };
}
/*
async function carregarPdfProvisorio() {
  try {
    const response = await fetch('./media/a.pdf');
    if (!response.ok) {
      throw new Error(`Erro ao buscar o arquivo: ${response.statusText}`);
    }
    const arrayBuffer = await response.arrayBuffer();
    const typedarray = new Uint8Array(arrayBuffer);

    extrairTextoPDF(typedarray);
    alternarTelas();
  } catch (error) {
    console.error('Erro ao carregar PDF provisório:', error);
  }
}

carregarPdfProvisorio();
*/
async function extrairTextoPDF(data) {
  try {
    const pdf = await pdfjsLib.getDocument(data).promise;
    let textoCompleto = '';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const textoPagina = textContent.items.map(item => item.str).join(' ');
      textoCompleto += textoPagina + ' ';
    }

    const dadosExtraidos = extrairDadosConta(textoCompleto);

    // Atualização dos elementos na tela
    UniConsDisplay.textContent = `UC: ${dadosExtraidos.unidadeConsumidora}`;
    if (MesDisplay) MesDisplay.textContent = dadosExtraidos.mesReferencia;
    
    ValorGeracao.textContent = dadosExtraidos.valorCobradoGeracao;
    if (ValorContaDisplay) ValorContaDisplay.textContent = `R$ ${dadosExtraidos.valorConta}`;
    
    KwhInjet.textContent = `${dadosExtraidos.kwhGeracaoPropria} kWh gerados`;
    if (PorcentagemDisplay) PorcentagemDisplay.textContent = dadosExtraidos.porcentagemInjetada;
    
    Economizado.textContent = dadosExtraidos.valorEconomizado;
    Taxa.textContent = `Taxa ${dadosExtraidos.taxa}`;
    
    if (KwhTotal) {
      KwhTotal.textContent = `${dadosExtraidos.kwhTotais} kWh`;
    }

  } catch (error) {
    console.error('Erro ao processar o texto do PDF:', error);
  }
}