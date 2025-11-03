import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import QRCode from 'qrcode';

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

const adicionarCabecalho = async (doc: jsPDF, titulo: string) => {
  const config = getConfiguracao();
  const pageWidth = doc.internal.pageSize.getWidth();
  
  // Fundo colorido no topo
  doc.setFillColor(19, 127, 236); // Cor primária
  doc.rect(0, 0, pageWidth, 55, 'F');
  
  // Logo se disponível
  let logoX = 15;
  if (config.logoUrl) {
    try {
      doc.addImage(config.logoUrl, 'PNG', 15, 10, 35, 35);
      logoX = 55;
    } catch (error) {
      console.error('Erro ao adicionar logo:', error);
      logoX = 15;
    }
  }
  
  // Nome da empresa (branco)
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(config.nomeEmpresa, logoX, 20);
  
  // Título do relatório (branco)
  doc.setFontSize(13);
  doc.setFont('helvetica', 'normal');
  doc.text(titulo, logoX, 30);
  
  // Data de geração (branco claro)
  doc.setTextColor(240, 240, 240);
  doc.setFontSize(9);
  doc.text(
    `Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`, 
    logoX, 
    40
  );
  
  // QR Code no canto direito
  const qrText = `${config.nomeEmpresa} - ${titulo} - ${new Date().toISOString()}`;
  const qrCodeUrl = await gerarQRCode(qrText);
  if (qrCodeUrl) {
    try {
      doc.addImage(qrCodeUrl, 'PNG', pageWidth - 35, 10, 25, 25);
    } catch (error) {
      console.error('Erro ao adicionar QR Code:', error);
    }
  }
  
  // Resetar cor do texto
  doc.setTextColor(0, 0, 0);
};

const adicionarRodape = (doc: jsPDF, pageNum: number, totalPages: number) => {
  const pageHeight = doc.internal.pageSize.getHeight();
  const pageWidth = doc.internal.pageSize.getWidth();
  const config = getConfiguracao();
  
  // Faixa colorida no rodapé
  doc.setFillColor(19, 127, 236);
  doc.rect(0, pageHeight - 25, pageWidth, 25, 'F');
  
  // Linha branca separadora
  doc.setDrawColor(255, 255, 255);
  doc.setLineWidth(0.5);
  doc.line(15, pageHeight - 25, pageWidth - 15, pageHeight - 25);
  
  // Texto do rodapé (branco)
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(config.nomeEmpresa, 15, pageHeight - 14);
  
  // Número da página
  doc.setFont('helvetica', 'normal');
  doc.text(`Página ${pageNum} de ${totalPages}`, pageWidth - 15, pageHeight - 14, { align: 'right' });
  
  // Data e hora
  doc.setFontSize(7);
  doc.text(
    new Date().toLocaleString('pt-BR'),
    pageWidth / 2,
    pageHeight - 14,
    { align: 'center' }
  );
  
  // Resetar cor do texto
  doc.setTextColor(0, 0, 0);
  doc.setLineWidth(0.1);
};

export const gerarRelatorioUnidades = async (dados: any[]) => {
  const doc = new jsPDF();
  await adicionarCabecalho(doc, 'Relatório Comparativo de Unidades');
  
  // Preparar dados para tabela
  const tableData = dados.map(d => [
    d.unidade,
    d.media,
    d.respostas.toString()
  ]);
  
  autoTable(doc, {
    startY: 60,
    head: [['Unidade', 'Nota Média', 'Nº Respostas']],
    body: tableData,
    theme: 'grid',
    headStyles: { 
      fillColor: [19, 127, 236],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 11,
      halign: 'center'
    },
    styles: { 
      fontSize: 10,
      cellPadding: 5,
      lineColor: [200, 200, 200],
      lineWidth: 0.1
    },
    alternateRowStyles: {
      fillColor: [245, 247, 250]
    },
    margin: { left: 15, right: 15, bottom: 30 }
  });
  
  const totalPages = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    adicionarRodape(doc, i, totalPages);
  }
  
  doc.save(`relatorio-unidades-${new Date().toISOString().split('T')[0]}.pdf`);
};

export const gerarRelatorioPerguntas = async (perguntas: any[], dadosPorPergunta: any) => {
  const doc = new jsPDF();
  await adicionarCabecalho(doc, 'Relatório de Respostas por Pergunta');
  
  let startY = 50;
  
  perguntas.forEach((pergunta, index) => {
    if (index > 0) {
      doc.addPage();
      startY = 50;
    }
    
    // Título da pergunta
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(formatarNomePergunta(pergunta), 15, startY);
    startY += 10;
    
    // Dados da pergunta
    const dados = dadosPorPergunta[pergunta] || [];
    const tableData = dados.map((d: any) => [
      d.unidade,
      d.media,
      d.total?.toString() || '0'
    ]);
    
    autoTable(doc, {
      startY,
      head: [['Unidade', 'Nota Média', 'Total']],
      body: tableData,
      theme: 'grid',
      headStyles: { 
        fillColor: [19, 127, 236],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 10,
        halign: 'center'
      },
      styles: { 
        fontSize: 9,
        cellPadding: 4,
        lineColor: [200, 200, 200],
        lineWidth: 0.1
      },
      alternateRowStyles: {
        fillColor: [245, 247, 250]
      },
      margin: { left: 15, right: 15, bottom: 30 }
    });
  });
  
  const totalPages = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    adicionarRodape(doc, i, totalPages);
  }
  
  doc.save(`relatorio-perguntas-${new Date().toISOString().split('T')[0]}.pdf`);
};

export const gerarRelatorioFeedback = async (feedbacks: any[]) => {
  const doc = new jsPDF();
  await adicionarCabecalho(doc, 'Relatório de Feedback e Sugestões');
  
  let startY = 50;
  
  feedbacks.forEach((feedback, index) => {
    if (startY > 250) {
      doc.addPage();
      startY = 20;
    }
    
    // Cabeçalho do feedback
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(`${index + 1}. ${feedback.nome}`, 15, startY);
    startY += 6;
    
    // Informações de contato
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(`Email: ${feedback.email} | Tel: ${feedback.celular}`, 15, startY);
    startY += 5;
    doc.text(`Unidade: ${feedback.unidade} | Data: ${new Date(feedback.data).toLocaleDateString('pt-BR')}`, 15, startY);
    startY += 8;
    
    // Sugestões
    doc.setFontSize(9);
    const sugestoesLinhas = doc.splitTextToSize(feedback.sugestoes || 'Sem comentários', 180);
    doc.text(sugestoesLinhas, 15, startY);
    startY += (sugestoesLinhas.length * 5) + 10;
    
    // Linha separadora
    doc.setDrawColor(220, 220, 220);
    doc.line(15, startY, 195, startY);
    startY += 10;
  });
  
  const totalPages = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    adicionarRodape(doc, i, totalPages);
  }
  
  doc.save(`relatorio-feedback-${new Date().toISOString().split('T')[0]}.pdf`);
};

const formatarNomePergunta = (key: string): string => {
  return key
    .replace('nota', '')
    .replace(/([A-Z])/g, ' $1')
    .trim()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};
