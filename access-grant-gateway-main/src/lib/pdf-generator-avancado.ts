import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import QRCode from 'qrcode';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface ConfiguracaoEmpresa {
  nomeEmpresa: string;
  logoUrl?: string;
}

const getConfiguracao = (): ConfiguracaoEmpresa => {
  const configStr = localStorage.getItem('empresa_config');
  if (configStr) {
    return JSON.parse(configStr);
  }
  return {
    nomeEmpresa: 'Bioteste Online',
    logoUrl: ''
  };
};

const gerarQRCode = async (texto: string): Promise<string> => {
  try {
    return await QRCode.toDataURL(texto, {
      width: 80,
      margin: 1,
      color: {
        dark: '#137fec',
        light: '#ffffff'
      }
    });
  } catch (error) {
    console.error('Erro ao gerar QR Code:', error);
    return '';
  }
};

const adicionarCabecalhoAvancado = async (doc: jsPDF, titulo: string, subtitulo: string) => {
  const config = getConfiguracao();
  const pageWidth = doc.internal.pageSize.getWidth();
  
  doc.setFillColor(19, 127, 236);
  doc.rect(0, 0, pageWidth, 50, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(config.nomeEmpresa, 15, 15);
  
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(titulo, 15, 28);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(subtitulo, 15, 38);
  
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`Gerado em: ${format(new Date(), 'dd/MM/yyyy HH:mm', { locale: ptBR })}`, 15, 45);
  
  const qrText = `${config.nomeEmpresa} - ${titulo}`;
  const qrCodeUrl = await gerarQRCode(qrText);
  if (qrCodeUrl) {
    try {
      doc.addImage(qrCodeUrl, 'PNG', pageWidth - 40, 8, 32, 32);
    } catch (error) {
      console.error('Erro ao adicionar QR Code:', error);
    }
  }
  
  doc.setTextColor(0, 0, 0);
};

const adicionarRodapeAvancado = (doc: jsPDF, pageNum: number, totalPages: number) => {
  const pageHeight = doc.internal.pageSize.getHeight();
  const pageWidth = doc.internal.pageSize.getWidth();
  const config = getConfiguracao();
  
  doc.setFillColor(19, 127, 236);
  doc.rect(0, pageHeight - 20, pageWidth, 20, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(config.nomeEmpresa, 15, pageHeight - 10);
  
  doc.setFont('helvetica', 'normal');
  doc.text(`Pagina ${pageNum} de ${totalPages}`, pageWidth - 15, pageHeight - 10, { align: 'right' });
  
  doc.setFontSize(7);
  doc.text(format(new Date(), 'dd/MM/yyyy HH:mm', { locale: ptBR }), pageWidth / 2, pageHeight - 10, { align: 'center' });
  
  doc.setTextColor(0, 0, 0);
};

const adicionarObservacao = (doc: jsPDF, startY: number, titulo: string, texto: string): number => {
  const pageWidth = doc.internal.pageSize.getWidth();
  const maxWidth = pageWidth - 30;
  
  doc.setFillColor(245, 247, 250);
  doc.setDrawColor(19, 127, 236);
  doc.setLineWidth(0.5);
  
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(19, 127, 236);
  doc.text(titulo, 15, startY + 5);
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);
  
  const linhas = doc.splitTextToSize(texto, maxWidth);
  const alturaBox = Math.max(35, linhas.length * 5 + 15);
  
  doc.roundedRect(15, startY, maxWidth, alturaBox, 2, 2, 'FD');
  doc.text(linhas, 20, startY + 12);
  
  return startY + alturaBox + 5;
};

// Adiciona gráfico visual de barras
const adicionarGraficoBarras = (doc: jsPDF, startY: number, dados: { label: string; valor: number; max: number }[]): number => {
  const pageWidth = doc.internal.pageSize.getWidth();
  let currentY = startY;
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  
  dados.forEach(item => {
    const porcentagem = (item.valor / item.max) * 100;
    const barWidth = (porcentagem / 100) * 130;
    
    // Label da pergunta
    doc.setTextColor(0, 0, 0);
    doc.text(item.label.substring(0, 45), 15, currentY);
    
    // Determina cor baseado na nota
    let cor: [number, number, number] = [59, 130, 246];
    if (item.valor >= 9) cor = [34, 197, 94];
    else if (item.valor >= 7) cor = [16, 185, 129];
    else if (item.valor >= 5) cor = [234, 179, 8];
    else cor = [239, 68, 68];
    
    // Barra de fundo (cinza claro)
    doc.setFillColor(229, 231, 235);
    doc.rect(55, currentY - 3, 130, 5, 'F');
    
    // Barra colorida
    doc.setFillColor(cor[0], cor[1], cor[2]);
    doc.rect(55, currentY - 3, barWidth, 5, 'F');
    
    // Valor numérico
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'bold');
    doc.text(item.valor.toFixed(1), 188, currentY, { align: 'right' });
    
    doc.setFont('helvetica', 'normal');
    currentY += 7;
  });
  
  return currentY + 3;
};

// Adiciona análise detalhada de uma pergunta específica
const adicionarAnalisePergunta = (doc: jsPDF, startY: number, numeroPergunta: number, nomePergunta: string, dados: any[], chaveOriginal: string): number => {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let currentY = startY;
  
  // Verifica se precisa de nova página
  if (currentY > pageHeight - 80) {
    doc.addPage();
    currentY = 60;
  }
  
  // Título da pergunta
  doc.setFillColor(19, 127, 236);
  doc.rect(15, currentY, pageWidth - 30, 12, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(`PERGUNTA ${numeroPergunta}: ${nomePergunta}`, 20, currentY + 8);
  currentY += 18;
  
  // Coleta dados da pergunta
  const respostas = dados.map(d => converterNota(d[chaveOriginal])).filter(v => !isNaN(v) && v > 0);
  const media = respostas.length > 0 ? respostas.reduce((a, b) => a + b, 0) / respostas.length : 0;
  const maximo = Math.max(...respostas, 0);
  const minimo = Math.min(...respostas.filter(v => v > 0), 10);
  
  // Distribuição de notas
  const dist = { '0-4': 0, '5-6': 0, '7-8': 0, '9-10': 0 };
  respostas.forEach(nota => {
    if (nota <= 4) dist['0-4']++;
    else if (nota <= 6) dist['5-6']++;
    else if (nota <= 8) dist['7-8']++;
    else dist['9-10']++;
  });
  
  doc.setTextColor(0, 0, 0);
  
  // Caixas de métricas
  const boxW = 43;
  const boxH = 18;
  const spacing = 3;
  
  // Box Média
  const corMedia: [number, number, number] = media >= 8 ? [34, 197, 94] : media >= 6 ? [234, 179, 8] : [239, 68, 68];
  doc.setFillColor(corMedia[0], corMedia[1], corMedia[2], 0.15);
  doc.setDrawColor(corMedia[0], corMedia[1], corMedia[2]);
  doc.roundedRect(15, currentY, boxW, boxH, 2, 2, 'FD');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(corMedia[0], corMedia[1], corMedia[2]);
  doc.text('Media', 15 + boxW/2, currentY + 6, { align: 'center' });
  doc.setFontSize(14);
  doc.text(media.toFixed(1), 15 + boxW/2, currentY + 14, { align: 'center' });
  
  // Box Máximo
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(59, 130, 246);
  doc.roundedRect(15 + boxW + spacing, currentY, boxW, boxH, 2, 2, 'FD');
  doc.setFontSize(8);
  doc.setTextColor(59, 130, 246);
  doc.text('Maxima', 15 + boxW + spacing + boxW/2, currentY + 6, { align: 'center' });
  doc.setFontSize(14);
  doc.text(maximo.toFixed(1), 15 + boxW + spacing + boxW/2, currentY + 14, { align: 'center' });
  
  // Box Mínimo
  doc.setFillColor(254, 242, 242);
  doc.setDrawColor(239, 68, 68);
  doc.roundedRect(15 + (boxW + spacing) * 2, currentY, boxW, boxH, 2, 2, 'FD');
  doc.setFontSize(8);
  doc.setTextColor(239, 68, 68);
  doc.text('Minima', 15 + (boxW + spacing) * 2 + boxW/2, currentY + 6, { align: 'center' });
  doc.setFontSize(14);
  doc.text(minimo.toFixed(1), 15 + (boxW + spacing) * 2 + boxW/2, currentY + 14, { align: 'center' });
  
  // Box Respostas
  doc.setFillColor(245, 247, 250);
  doc.setDrawColor(107, 114, 128);
  doc.roundedRect(15 + (boxW + spacing) * 3, currentY, boxW, boxH, 2, 2, 'FD');
  doc.setFontSize(8);
  doc.setTextColor(107, 114, 128);
  doc.text('Respostas', 15 + (boxW + spacing) * 3 + boxW/2, currentY + 6, { align: 'center' });
  doc.setFontSize(14);
  doc.text(respostas.length.toString(), 15 + (boxW + spacing) * 3 + boxW/2, currentY + 14, { align: 'center' });
  
  currentY += boxH + 8;
  doc.setTextColor(0, 0, 0);
  
  // Gráfico de distribuição
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(75, 85, 99);
  doc.text('Distribuicao de Notas:', 15, currentY);
  currentY += 6;
  
  const totalDist = Object.values(dist).reduce((a, b) => a + b, 0);
  
  // Barras de distribuição
  const labels = [
    { faixa: '0-4 (Insatisfeito)', valor: dist['0-4'], cor: [239, 68, 68] as [number, number, number] },
    { faixa: '5-6 (Regular)', valor: dist['5-6'], cor: [234, 179, 8] as [number, number, number] },
    { faixa: '7-8 (Bom)', valor: dist['7-8'], cor: [16, 185, 129] as [number, number, number] },
    { faixa: '9-10 (Excelente)', valor: dist['9-10'], cor: [34, 197, 94] as [number, number, number] }
  ];
  
  labels.forEach(item => {
    const perc = totalDist > 0 ? (item.valor / totalDist) * 100 : 0;
    const barW = (perc / 100) * 100;
    
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    doc.text(item.faixa, 15, currentY);
    
    // Fundo cinza
    doc.setFillColor(229, 231, 235);
    doc.rect(80, currentY - 3, 100, 5, 'F');
    
    // Barra colorida
    if (barW > 0) {
      doc.setFillColor(item.cor[0], item.cor[1], item.cor[2]);
      doc.rect(80, currentY - 3, barW, 5, 'F');
    }
    
    // Percentual
    doc.setFont('helvetica', 'bold');
    doc.text(`${item.valor} (${perc.toFixed(0)}%)`, 183, currentY, { align: 'right' });
    
    currentY += 6;
  });
  
  currentY += 5;
  
  // Análise textual
  let analise = '';
  if (media >= 9) {
    analise = `EXCELENTE desempenho neste criterio! A media de ${media.toFixed(1)} demonstra alta satisfacao dos clientes. Manter este padrao de qualidade.`;
  } else if (media >= 7) {
    analise = `BOM desempenho com media ${media.toFixed(1)}. Ha espaco para melhorias incrementais que podem elevar ainda mais a satisfacao.`;
  } else if (media >= 5) {
    analise = `Desempenho REGULAR com media ${media.toFixed(1)}. REQUER ATENCAO: Implementar acoes de melhoria especificas para este criterio.`;
  } else {
    analise = `CRITICO: Media de apenas ${media.toFixed(1)}. ACAO IMEDIATA NECESSARIA. Este criterio esta impactando negativamente a experiencia dos clientes.`;
  }
  
  doc.setFillColor(245, 247, 250);
  doc.setDrawColor(19, 127, 236);
  doc.roundedRect(15, currentY, pageWidth - 30, 20, 2, 2, 'FD');
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);
  const linhasAnalise = doc.splitTextToSize(analise, pageWidth - 40);
  doc.text(linhasAnalise, 20, currentY + 6);
  
  currentY += 25;
  
  return currentY;
};

const converterNota = (nota: any): number => {
  if (!nota && nota !== 0) return 0;
  
  if (typeof nota === 'number') return nota;
  
  const notaStr = String(nota).toLowerCase().trim();
  
  const numDireto = parseFloat(notaStr);
  if (!isNaN(numDireto)) return numDireto;
  
  if (notaStr.includes('otimo') || notaStr.includes('excelente') || notaStr.includes('😊') || notaStr.includes('🤩')) return 10;
  if (notaStr.includes('muito bom') || notaStr.includes('🙂')) return 8.5;
  if (notaStr.includes('bom')) return 7.5;
  if (notaStr.includes('regular') || notaStr.includes('medio') || notaStr.includes('😐')) return 5;
  if (notaStr.includes('ruim') || notaStr.includes('insatisfeito') || notaStr.includes('😞')) return 2.5;
  if (notaStr.includes('pessimo') || notaStr.includes('muito ruim')) return 1;
  
  return 0;
};

const calcularMediaDados = (dados: any[]): number => {
  if (dados.length === 0) return 0;
  
  let totalNotas = 0;
  let countNotas = 0;
  
  dados.forEach(d => {
    Object.keys(d).forEach(key => {
      if (['Nome', 'E-mail', 'Celular', 'Data pesquisa', 'unidades', 'unidade', 'nome_unidade', 
           'sugestoes', 'feedback', 'comentarios', 'data_registro', 'created_at', 'Título da pesquisa', 'Titulo da pesquisa'].includes(key)) {
        return;
      }
      
      const nota = converterNota(d[key]);
      if (!isNaN(nota) && nota > 0) {
        totalNotas += nota;
        countNotas++;
      }
    });
  });
  
  return countNotas > 0 ? totalNotas / countNotas : 0;
};

const formatarNomePergunta = (key: string): string => {
  let nome = key.replace(/^(nota|pergunta|questao|question)_?/gi, '');
  
  nome = nome.replace(/[_-]/g, ' ');
  
  nome = nome.split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
  
  return nome.trim() || key;
};

const obterEmoji = (media: number): string => {
  return '';
};

export const gerarRelatorioPorUnidade = async (
  unidade: string,
  dados: any[],
  periodo: { inicio: string; fim: string }
) => {
  const doc = new jsPDF();
  
  const dadosUnidade = dados.filter(d => 
    (d.unidades || d.unidade || d.nome_unidade) === unidade
  );
  
  if (dadosUnidade.length === 0) {
    throw new Error('Nenhum dado encontrado para esta unidade');
  }
  
  await adicionarCabecalhoAvancado(
    doc,
    `Relatorio de Qualidade - ${unidade}`,
    `Periodo: ${format(new Date(periodo.inicio), 'dd/MM/yyyy', { locale: ptBR })} a ${format(new Date(periodo.fim), 'dd/MM/yyyy', { locale: ptBR })}`
  );
  
  let currentY = 60;
  
  // RESUMO EXECUTIVO
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(19, 127, 236);
  doc.text('RESUMO EXECUTIVO', 15, currentY);
  currentY += 10;
  
  const mediaGeral = calcularMediaDados(dadosUnidade);
  const totalRespostas = dadosUnidade.length;
  
  const boxWidth = 60;
  const boxHeight = 22;
  const boxSpacing = 4;
  
  // Box Total Respostas
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(59, 130, 246);
  doc.roundedRect(15, currentY, boxWidth, boxHeight, 2, 2, 'FD');
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(59, 130, 246);
  doc.text('Total Respostas', 45, currentY + 7, { align: 'center' });
  doc.setFontSize(16);
  doc.setTextColor(0, 0, 0);
  doc.text(totalRespostas.toString(), 45, currentY + 16, { align: 'center' });
  
  // Box Média Geral
  const corMedia: [number, number, number] = mediaGeral >= 8 ? [34, 197, 94] : mediaGeral >= 6 ? [234, 179, 8] : [239, 68, 68];
  doc.setFillColor(corMedia[0], corMedia[1], corMedia[2], 0.15);
  doc.setDrawColor(corMedia[0], corMedia[1], corMedia[2]);
  doc.roundedRect(15 + boxWidth + boxSpacing, currentY, boxWidth, boxHeight, 2, 2, 'FD');
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(corMedia[0], corMedia[1], corMedia[2]);
  doc.text('Media Geral', 45 + boxWidth + boxSpacing, currentY + 7, { align: 'center' });
  doc.setFontSize(16);
  doc.text(`${mediaGeral.toFixed(1)}`, 45 + boxWidth + boxSpacing, currentY + 16, { align: 'center' });
  
  // Box Status
  const status = mediaGeral >= 8 ? 'EXCELENTE' : mediaGeral >= 6 ? 'BOM' : 'ATENCAO';
  const corStatus: [number, number, number] = mediaGeral >= 8 ? [34, 197, 94] : mediaGeral >= 6 ? [234, 179, 8] : [239, 68, 68];
  doc.setFillColor(corStatus[0], corStatus[1], corStatus[2], 0.15);
  doc.setDrawColor(corStatus[0], corStatus[1], corStatus[2]);
  doc.roundedRect(15 + (boxWidth + boxSpacing) * 2, currentY, boxWidth, boxHeight, 2, 2, 'FD');
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(corStatus[0], corStatus[1], corStatus[2]);
  doc.text('Status Qualidade', 45 + (boxWidth + boxSpacing) * 2, currentY + 7, { align: 'center' });
  doc.setFontSize(11);
  doc.text(status, 45 + (boxWidth + boxSpacing) * 2, currentY + 16, { align: 'center' });
  
  currentY += boxHeight + 12;
  doc.setTextColor(0, 0, 0);
  
  // VISÃO GERAL POR CRITÉRIOS
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(19, 127, 236);
  doc.text('VISAO GERAL POR CRITERIOS', 15, currentY);
  currentY += 8;
  doc.setTextColor(0, 0, 0);
  
  const perguntas = Object.keys(dadosUnidade[0] || {}).filter(key => 
    !['Nome', 'E-mail', 'Celular', 'Data pesquisa', 'unidades', 'unidade', 'nome_unidade', 
      'sugestoes', 'feedback', 'comentarios', 'data_registro', 'created_at', 'Título da pesquisa', 'Titulo da pesquisa'].includes(key)
  );
  
  const dadosGrafico = perguntas.map(pergunta => {
    const valores = dadosUnidade.map(d => converterNota(d[pergunta])).filter(v => !isNaN(v) && v > 0);
    const media = valores.length > 0 ? valores.reduce((a, b) => a + b, 0) / valores.length : 0;
    return {
      label: formatarNomePergunta(pergunta),
      valor: media,
      max: 10,
      chaveOriginal: pergunta
    };
  }).filter(d => d.valor > 0).sort((a, b) => b.valor - a.valor);
  
  if (dadosGrafico.length > 0) {
    currentY = adicionarGraficoBarras(doc, currentY, dadosGrafico);
  }
  
  // ANÁLISE DETALHADA POR PERGUNTA
  doc.addPage();
  await adicionarCabecalhoAvancado(doc, `Relatorio Qualidade - ${unidade}`, 'Analise Detalhada');
  currentY = 60;
  
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(19, 127, 236);
  doc.text('ANALISE DETALHADA POR PERGUNTA', 15, currentY);
  currentY += 12;
  doc.setTextColor(0, 0, 0);
  
  dadosGrafico.forEach((item, index) => {
    currentY = adicionarAnalisePergunta(doc, currentY, index + 1, item.label, dadosUnidade, item.chaveOriginal);
  });
  
  // ANÁLISE TEMPORAL
  doc.addPage();
  await adicionarCabecalhoAvancado(doc, `Relatorio Qualidade - ${unidade}`, 'Evolucao Temporal');
  currentY = 60;
  
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(19, 127, 236);
  doc.text('COMPARACAO TEMPORAL', 15, currentY);
  currentY += 10;
  doc.setTextColor(0, 0, 0);
  
  const metadeInicial = dadosUnidade.slice(0, Math.floor(dadosUnidade.length / 2));
  const metadeFinal = dadosUnidade.slice(Math.floor(dadosUnidade.length / 2));
  
  const mediaInicial = calcularMediaDados(metadeInicial);
  const mediaFinal = calcularMediaDados(metadeFinal);
  const variacao = mediaInicial > 0 ? ((mediaFinal - mediaInicial) / mediaInicial) * 100 : 0;
  
  const textoTemporal = 
    `PRIMEIRA METADE DO PERIODO:\n` +
    `- Media: ${mediaInicial.toFixed(1)} pontos\n` +
    `- Total de respostas: ${metadeInicial.length}\n\n` +
    `SEGUNDA METADE DO PERIODO:\n` +
    `- Media: ${mediaFinal.toFixed(1)} pontos\n` +
    `- Total de respostas: ${metadeFinal.length}\n\n` +
    `VARIACAO: ${variacao > 0 ? '+' : ''}${variacao.toFixed(1)}%\n\n` +
    `INTERPRETACAO: ${
      variacao > 5 ? 'Houve melhora significativa na qualidade percebida. Os esforcos de melhoria estao trazendo resultados positivos.' : 
      variacao < -5 ? 'ATENCAO: Detectada queda na qualidade. Investigar causas imediatamente e implementar acoes corretivas.' : 
      'A qualidade se manteve estavel no periodo. Continuar monitorando e buscando oportunidades de melhoria continua.'
    }`;
  
  currentY = adicionarObservacao(doc, currentY, 'Evolucao da Satisfacao', textoTemporal);
  
  // RECOMENDAÇÕES ESTRATÉGICAS
  currentY += 5;
  
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(19, 127, 236);
  doc.text('RECOMENDACOES ESTRATEGICAS', 15, currentY);
  currentY += 10;
  doc.setTextColor(0, 0, 0);
  
  const melhoresCriterios = dadosGrafico.slice(0, 3);
  const pioresCriterios = dadosGrafico.slice(-3).reverse();
  
  let recomendacoes = `PONTOS FORTES:\n\n`;
  melhoresCriterios.forEach((item, idx) => {
    recomendacoes += `${idx + 1}. ${item.label}: ${item.valor.toFixed(1)}/10 - ${item.valor >= 9 ? 'Excepcional' : 'Satisfatorio'}\n`;
  });
  
  recomendacoes += `\n\nOPORTUNIDADES DE MELHORIA:\n\n`;
  pioresCriterios.forEach((item, idx) => {
    recomendacoes += `${idx + 1}. ${item.label}: ${item.valor.toFixed(1)}/10 - ${item.valor < 5 ? 'Critico' : item.valor < 7 ? 'Requer atencao' : 'A aprimorar'}\n`;
  });
  
  recomendacoes += `\n\nPLANO DE ACAO:\n\n`;
  if (mediaGeral >= 8.5) {
    recomendacoes += `- Manter excelente padrao alcancado\n- Documentar melhores praticas\n- Replicar em outras unidades\n- Reconhecer equipe envolvida`;
  } else if (mediaGeral >= 7) {
    recomendacoes += `- Focar nos criterios de menor desempenho\n- Realizar treinamentos especificos\n- Definir metas mensuraveis\n- Monitoramento quinzenal`;
  } else {
    recomendacoes += `- URGENTE: Plano de recuperacao imediato\n- Auditoria completa dos processos\n- Pesquisa qualitativa com clientes\n- Treinamento intensivo da equipe\n- Acompanhamento semanal rigoroso`;
  }
  
  currentY = adicionarObservacao(doc, currentY, 'Direcionamento para Melhoria Continua', recomendacoes);
  
  // Adiciona rodapé em todas as páginas
  const totalPages = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    adicionarRodapeAvancado(doc, i, totalPages);
  }
  
  const nomeArquivo = `Relatorio_Qualidade_${unidade.replace(/\s+/g, '_')}_${format(new Date(), 'ddMMyyyy', { locale: ptBR })}.pdf`;
  doc.save(nomeArquivo);
};