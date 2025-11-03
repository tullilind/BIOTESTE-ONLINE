import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, BarChart3, Download, Loader2, FileText } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { toast } from 'sonner';
import { databaseApi } from '@/lib/api';
import { gerarRelatorioUnidades, gerarRelatorioPerguntas, gerarRelatorioFeedback } from '@/lib/pdf-generator';
import { gerarRelatorioPorUnidade } from '@/lib/pdf-generator-avancado';
import { parse, parseISO, isValid } from 'date-fns';

const Relatorios = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [dados, setDados] = useState<any[]>([]);
  const [unidadeFiltro, setUnidadeFiltro] = useState('all');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [unidadesDisponiveis, setUnidadesDisponiveis] = useState<string[]>([]);
  const [perguntasDisponiveis, setPerguntasDisponiveis] = useState<string[]>([]);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [carregandoPagina, setCarregandoPagina] = useState(false);

  useEffect(() => {
    carregarDados();
  }, [paginaAtual]);

  // Converter emoji/texto para valor numérico
  const converterNotaParaValor = (nota: string): number => {
    if (!nota) return 0;
    const notaLower = nota.toLowerCase();
    
    if (notaLower.includes('ótimo') || notaLower.includes('😊')) return 10;
    if (notaLower.includes('bom') || notaLower.includes('🙂')) return 7.5;
    if (notaLower.includes('regular') || notaLower.includes('😐')) return 5;
    if (notaLower.includes('ruim') || notaLower.includes('😞')) return 2.5;
    
    return 0;
  };

  const carregarDados = async () => {
    setCarregandoPagina(true);
    try {
      const response = await databaseApi.getPaginated(paginaAtual, 200);
      console.log('Dados recebidos:', response);
      
      if (response.success && response.data) {
        // Se for primeira página, substituir. Caso contrário, adicionar
        if (paginaAtual === 1) {
          setDados(response.data);
        } else {
          setDados(prev => [...prev, ...response.data]);
        }
        
        // Calcular total de páginas
        const total = Math.ceil(response.totalRows / 200);
        setTotalPaginas(total);
        
        // Extrair unidades únicas do campo "unidades"
        const unidades = [...new Set(
          response.data
            .map((item: any) => item.unidades || item.unidade || item.nome_unidade)
            .filter(Boolean)
        )];
        setUnidadesDisponiveis(unidades as string[]);
        
        // Identificar perguntas de satisfação
        const primeiroRegistro = response.data[0];
        if (primeiroRegistro) {
          const perguntas = Object.keys(primeiroRegistro).filter(key => 
            key.toLowerCase().startsWith('nota') && 
            primeiroRegistro[key] // tem valor
          );
          setPerguntasDisponiveis(perguntas);
          console.log('Perguntas encontradas:', perguntas);
        }
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      toast.error('Erro ao carregar dados do banco');
    } finally {
      setLoading(false);
      setCarregandoPagina(false);
    }
  };

  const carregarMaisDados = () => {
    if (paginaAtual < totalPaginas) {
      setPaginaAtual(prev => prev + 1);
    }
  };

// Utilidades de data robustas para múltiplos formatos
const parseDateFlexible = (raw: any): Date | null => {
  if (!raw) return null;
  if (raw instanceof Date && !isNaN(raw.getTime())) return raw;
  const v = String(raw).trim();

  // Timestamp numérico (segundos ou ms)
  if (/^\d+$/.test(v)) {
    const n = Number(v);
    const ms = v.length === 10 ? n * 1000 : n;
    const d = new Date(ms);
    return isNaN(d.getTime()) ? null : d;
    
  }

  // ISO direto
  try {
    const iso = parseISO(v);
    if (isValid(iso)) return iso;
  } catch {}

  // Padrões comuns (Brasil e internacionais)
  const patterns = [
    'dd/MM/yyyy HH:mm:ss',
    'dd/MM/yyyy HH:mm',
    'dd/MM/yyyy',
    'dd-MM-yyyy',
    'dd.MM.yyyy',
    'MM/dd/yyyy',
    'yyyy-MM-dd',
    'yyyy/MM/dd',
  ] as const;

  for (const p of patterns) {
    try {
      const d = parse(v, p, new Date());
      if (isValid(d)) return d;
    } catch {}
  }

  // Fallback nativo
  const native = new Date(v);
  return isNaN(native.getTime()) ? null : native;
};

const startOfDay = (d: Date) => {
  const dd = new Date(d);
  dd.setHours(0, 0, 0, 0);
  return dd;
};

const endOfDay = (d: Date) => {
  const dd = new Date(d);
  dd.setHours(23, 59, 59, 999);
  return dd;
};

const obterFeedbackIdentificados = () => {
  const dadosFiltrados = filtrarDados();
  return dadosFiltrados.filter(d => 
    (d.sugestoes || d.feedback || d.comentarios) && 
    (d.Nome || d['E-mail'] || d.Celular)
  ).map(d => ({
    nome: d.Nome || 'Não informado',
    email: d['E-mail'] || 'Não informado',
    celular: d.Celular || 'Não informado',
    sugestoes: d.sugestoes || d.feedback || d.comentarios || '',
    unidade: d.unidades || d.unidade || d.nome_unidade || 'Não informado',
    data: d['Data pesquisa'] || d.data_registro || d.data || d.created_at
  }));
};


const filtrarDados = () => {
    let dadosFiltrados = [...dados];

    if (unidadeFiltro !== 'all') {
      dadosFiltrados = dadosFiltrados.filter(d => 
        (d.unidades || d.unidade || d.nome_unidade)?.toLowerCase().includes(unidadeFiltro.toLowerCase())
      );
    }

    const inicio = dataInicio ? startOfDay(parseDateFlexible(dataInicio)!) : null;
    const fim = dataFim ? endOfDay(parseDateFlexible(dataFim)!) : null;

    if (inicio || fim) {
      dadosFiltrados = dadosFiltrados.filter(d => {
        const raw = d['Data pesquisa'] || d.data_registro || d.data || d.created_at;
        const dt = parseDateFlexible(raw);
        if (!dt) return false;
        if (inicio && dt < inicio) return false;
        if (fim && dt > fim) return false;
        return true;
      });
    }

    return dadosFiltrados;
  };

  const gerarDadosPorUnidade = () => {
    const dadosFiltrados = filtrarDados();
    const unidades = unidadesDisponiveis.length > 0 ? unidadesDisponiveis : ['Bioteste Central', 'Bioteste Jones Dos Santos Neves'];
    
    return unidades.map(unidade => {
      const dadosUnidade = dadosFiltrados.filter(d => 
        (d.unidades || d.unidade || d.nome_unidade)?.includes(unidade)
      );
      
      // Calcular média das notas
      let media = 0;
      const notasColunas = perguntasDisponiveis.length > 0 ? perguntasDisponiveis : 
        Object.keys(dadosUnidade[0] || {}).filter(key => key.toLowerCase().startsWith('nota'));
      
      if (notasColunas.length > 0 && dadosUnidade.length > 0) {
        const somaNotas = dadosUnidade.reduce((acc, d) => {
          return acc + notasColunas.reduce((sum, col) => {
            const valorNota = converterNotaParaValor(d[col]);
            return sum + valorNota;
          }, 0);
        }, 0);
        const totalAvaliacoes = dadosUnidade.filter(d => 
          notasColunas.some(col => d[col])
        ).length * notasColunas.length;
        
        media = totalAvaliacoes > 0 ? somaNotas / totalAvaliacoes : 0;
      }
      
      return {
        unidade: unidade.replace('Bioteste ', ''),
        media: media.toFixed(1),
        respostas: dadosUnidade.length
      };
    });
  };

  const gerarDadosTemporais = () => {
    const dadosFiltrados = filtrarDados();
    const mesesMap: { [key: string]: { soma: number; count: number } } = {};
    
    dadosFiltrados.forEach(d => {
      const dt = parseDateFlexible(d['Data pesquisa'] || d.data_registro || d.data || d.created_at);
      if (!dt) return;
      const mes = dt.toLocaleDateString('pt-BR', { month: 'short' });
      
      if (!mesesMap[mes]) mesesMap[mes] = { soma: 0, count: 0 };
      
      // Processar todas as colunas de nota
      perguntasDisponiveis.forEach(col => {
        const valor = converterNotaParaValor(d[col]);
        if (valor > 0) {
          mesesMap[mes].soma += valor;
          mesesMap[mes].count++;
        }
      });
    });
    
    return Object.keys(mesesMap).map(mes => ({
      mes: mes.charAt(0).toUpperCase() + mes.slice(1),
      media: mesesMap[mes].count > 0 
        ? (mesesMap[mes].soma / mesesMap[mes].count).toFixed(1)
        : '0'
    }));
  };

  const gerarDistribuicaoNotas = () => {
    const dadosFiltrados = filtrarDados();
    const distribuicao = { 'Ruim': 0, 'Regular': 0, 'Bom': 0, 'Ótimo': 0 };
    
    dadosFiltrados.forEach(d => {
      perguntasDisponiveis.forEach(col => {
        const valor = converterNotaParaValor(d[col]);
        if (valor > 0) {
          if (valor <= 3) distribuicao['Ruim']++;
          else if (valor <= 6) distribuicao['Regular']++;
          else if (valor <= 8.5) distribuicao['Bom']++;
          else distribuicao['Ótimo']++;
        }
      });
    });
    
    return [
      { nota: '😞 Ruim', quantidade: distribuicao['Ruim'], color: '#ef4444' },
      { nota: '😐 Regular', quantidade: distribuicao['Regular'], color: '#f59e0b' },
      { nota: '🙂 Bom', quantidade: distribuicao['Bom'], color: '#3b82f6' },
      { nota: '😊 Ótimo', quantidade: distribuicao['Ótimo'], color: '#10b981' },
    ];
  };

  const calcularMediaGeral = () => {
    const dadosFiltrados = filtrarDados();
    let soma = 0;
    let count = 0;
    
    dadosFiltrados.forEach(d => {
      perguntasDisponiveis.forEach(col => {
        const valor = converterNotaParaValor(d[col]);
        if (valor > 0) {
          soma += valor;
          count++;
        }
      });
    });
    
    return count > 0 ? (soma / count).toFixed(1) : '0.0';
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

  const exportarRelatorio = () => {
    const dadosFiltrados = filtrarDados();
    const csv = [
      Object.keys(dadosFiltrados[0] || {}).join(','),
      ...dadosFiltrados.map(d => Object.values(d).join(','))
    ].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    toast.success('Relatório exportado com sucesso!');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Carregando dados...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <Button variant="ghost" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">Relatórios e Análises</h1>
            <p className="text-muted-foreground">
              Visualize métricas detalhadas dos dados do banco
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={exportarRelatorio} variant="outline">
              <Download className="h-4 w-4 mr-2" />
              CSV
            </Button>
            <Button onClick={() => gerarRelatorioUnidades(gerarDadosPorUnidade())} variant="outline">
              <FileText className="h-4 w-4 mr-2" />
              PDF Unidades
            </Button>
          </div>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Filtros</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-4">
              <div className="space-y-2">
                <Label>Unidade</Label>
                <Select value={unidadeFiltro} onValueChange={setUnidadeFiltro}>
                  <SelectTrigger>
                    <SelectValue placeholder="Todas as unidades" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas as unidades</SelectItem>
                    {unidadesDisponiveis.map(unidade => (
                      <SelectItem key={unidade} value={unidade}>
                        {unidade}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Data Início</Label>
                <Input type="date" value={dataInicio} onChange={(e) => setDataInicio(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Data Fim</Label>
                <Input type="date" value={dataFim} onChange={(e) => setDataFim(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Relatório Detalhado</Label>
                <Button 
                  onClick={async () => {
                    if (unidadeFiltro === 'all') {
                      toast.error('Selecione uma unidade específica');
                      return;
                    }
                    const dadosFiltrados = filtrarDados();
                    await gerarRelatorioPorUnidade(
                      unidadeFiltro,
                      dadosFiltrados,
                      {
                        inicio: dataInicio || 'Início',
                        fim: dataFim || 'Hoje'
                      }
                    );
                    toast.success('Relatório detalhado gerado!');
                  }}
                  className="w-full"
                  disabled={unidadeFiltro === 'all'}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  PDF Completo
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {dados.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <BarChart3 className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">Nenhum dado disponível</h3>
              <p className="text-muted-foreground">
                Não há dados no banco de dados para exibir relatórios
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-3 mb-6">
              <Card>
                <CardHeader>
                  <CardDescription>Total de Respostas</CardDescription>
                  <CardTitle className="text-3xl">
                    {filtrarDados().length}
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader>
                  <CardDescription>Nota Média Geral</CardDescription>
                  <CardTitle className="text-3xl text-primary">
                    {calcularMediaGeral()}
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader>
                  <CardDescription>Unidades Ativas</CardDescription>
                  <CardTitle className="text-3xl text-success">
                    {unidadesDisponiveis.length}
                  </CardTitle>
                </CardHeader>
              </Card>
            </div>

            <Tabs defaultValue="geral" className="mb-6">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="geral">Visão Geral</TabsTrigger>
                <TabsTrigger value="perguntas">Por Pergunta</TabsTrigger>
                <TabsTrigger value="unidades">Por Unidade</TabsTrigger>
                <TabsTrigger value="feedback">Feedback</TabsTrigger>
              </TabsList>

              <TabsContent value="geral" className="space-y-6 mt-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Evolução Temporal</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={gerarDadosTemporais()}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="mes" />
                          <YAxis domain={[0, 10]} />
                          <Tooltip />
                          <Legend />
                          <Line type="monotone" dataKey="media" stroke="hsl(var(--primary))" strokeWidth={2} name="Nota Média" />
                        </LineChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Distribuição de Notas</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={gerarDistribuicaoNotas()}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ nota, quantidade }) => `${nota}: ${quantidade}`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="quantidade"
                          >
                            {gerarDistribuicaoNotas().map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="perguntas" className="space-y-6 mt-6">
                <div className="flex justify-end mb-4">
                  <Button 
                    onClick={() => {
                      const dadosPorPergunta: any = {};
                      perguntasDisponiveis.forEach(p => {
                        const dadosFiltrados = filtrarDados();
                        dadosPorPergunta[p] = unidadesDisponiveis.map(unidade => {
                          const dadosUnidade = dadosFiltrados.filter(d => 
                            (d.unidades || d.unidade)?.includes(unidade)
                          );
                          let soma = 0;
                          let count = 0;
                          dadosUnidade.forEach(d => {
                            const valor = converterNotaParaValor(d[p]);
                            if (valor > 0) {
                              soma += valor;
                              count++;
                            }
                          });
                          return {
                            unidade: unidade.replace('Bioteste ', ''),
                            media: count > 0 ? (soma / count).toFixed(1) : '0',
                            total: count
                          };
                        });
                      });
                      gerarRelatorioPerguntas(perguntasDisponiveis, dadosPorPergunta);
                    }}
                    variant="outline"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Exportar PDF Perguntas
                  </Button>
                </div>
                {perguntasDisponiveis.length === 0 ? (
                  <Card>
                    <CardContent className="py-12 text-center">
                      <p className="text-muted-foreground">
                        Nenhuma pergunta de satisfação identificada nos dados
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  perguntasDisponiveis.map((pergunta) => {
                    const dadosFiltrados = filtrarDados();
                    
                    // Calcular média por unidade para esta pergunta específica
                    const dadosPorUnidade = unidadesDisponiveis.map(unidade => {
                      const dadosUnidade = dadosFiltrados.filter(d => 
                        (d.unidades || d.unidade)?.includes(unidade)
                      );
                      
                      let soma = 0;
                      let count = 0;
                      dadosUnidade.forEach(d => {
                        const valor = converterNotaParaValor(d[pergunta]);
                        if (valor > 0) {
                          soma += valor;
                          count++;
                        }
                      });
                      
                      return {
                        unidade: unidade.replace('Bioteste ', ''),
                        media: count > 0 ? (soma / count).toFixed(1) : '0'
                      };
                    });

                    // Distribuição para esta pergunta
                    const distribuicao = { 'Ruim': 0, 'Regular': 0, 'Bom': 0, 'Ótimo': 0 };
                    dadosFiltrados.forEach(d => {
                      const valor = converterNotaParaValor(d[pergunta]);
                      if (valor > 0) {
                        if (valor <= 3) distribuicao['Ruim']++;
                        else if (valor <= 6) distribuicao['Regular']++;
                        else if (valor <= 8.5) distribuicao['Bom']++;
                        else distribuicao['Ótimo']++;
                      }
                    });

                    const dadosDistribuicao = [
                      { nota: '😞 Ruim', quantidade: distribuicao['Ruim'], color: '#ef4444' },
                      { nota: '😐 Regular', quantidade: distribuicao['Regular'], color: '#f59e0b' },
                      { nota: '🙂 Bom', quantidade: distribuicao['Bom'], color: '#3b82f6' },
                      { nota: '😊 Ótimo', quantidade: distribuicao['Ótimo'], color: '#10b981' },
                    ];

                    return (
                      <Card key={pergunta}>
                        <CardHeader>
                          <CardTitle>{formatarNomePergunta(pergunta)}</CardTitle>
                          <CardDescription>
                            Análise detalhada por unidade e distribuição de respostas
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="grid gap-6 md:grid-cols-2">
                            <div>
                              <h4 className="text-sm font-medium mb-4">Média por Unidade</h4>
                              <ResponsiveContainer width="100%" height={250}>
                                <BarChart data={dadosPorUnidade}>
                                  <CartesianGrid strokeDasharray="3 3" />
                                  <XAxis dataKey="unidade" />
                                  <YAxis domain={[0, 10]} />
                                  <Tooltip />
                                  <Bar dataKey="media" fill="hsl(var(--primary))" name="Nota Média" />
                                </BarChart>
                              </ResponsiveContainer>
                            </div>
                            <div>
                              <h4 className="text-sm font-medium mb-4">Distribuição de Respostas</h4>
                              <ResponsiveContainer width="100%" height={250}>
                                <PieChart>
                                  <Pie
                                    data={dadosDistribuicao}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ nota, quantidade }) => quantidade > 0 ? `${nota.split(' ')[0]} ${quantidade}` : ''}
                                    outerRadius={70}
                                    fill="#8884d8"
                                    dataKey="quantidade"
                                  >
                                    {dadosDistribuicao.map((entry, idx) => (
                                      <Cell key={`cell-${idx}`} fill={entry.color} />
                                    ))}
                                  </Pie>
                                  <Tooltip />
                                </PieChart>
                              </ResponsiveContainer>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })
                )}
              </TabsContent>

              <TabsContent value="unidades" className="space-y-6 mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Comparativo por Unidade</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={400}>
                      <BarChart data={gerarDadosPorUnidade()}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="unidade" />
                        <YAxis yAxisId="left" orientation="left" domain={[0, 10]} />
                        <YAxis yAxisId="right" orientation="right" />
                        <Tooltip />
                        <Legend />
                        <Bar yAxisId="left" dataKey="media" fill="hsl(var(--primary))" name="Nota Média" />
                        <Bar yAxisId="right" dataKey="respostas" fill="hsl(var(--accent))" name="Nº Respostas" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                  {gerarDadosPorUnidade().map((unidade) => (
                    <Card key={unidade.unidade}>
                      <CardHeader>
                        <CardTitle>{unidade.unidade}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Nota Média:</span>
                            <span className="font-bold text-primary">{unidade.media}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Respostas:</span>
                            <span className="font-bold">{unidade.respostas}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="feedback" className="space-y-6 mt-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>Feedback e Sugestões</CardTitle>
                      <CardDescription>
                        Comentários de usuários identificados ({obterFeedbackIdentificados().length} registros)
                      </CardDescription>
                    </div>
                    {obterFeedbackIdentificados().length > 0 && (
                      <Button 
                        onClick={() => gerarRelatorioFeedback(obterFeedbackIdentificados())}
                        variant="outline"
                      >
                        <FileText className="h-4 w-4 mr-2" />
                        Exportar PDF
                      </Button>
                    )}
                  </CardHeader>
                  <CardContent>
                    {obterFeedbackIdentificados().length === 0 ? (
                      <div className="text-center py-12">
                        <p className="text-muted-foreground">Nenhum feedback identificado disponível</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {obterFeedbackIdentificados().map((feedback, idx) => (
                          <Card key={idx} className="bg-muted/50">
                            <CardContent className="pt-6">
                              <div className="space-y-3">
                                <div className="flex justify-between items-start">
                                  <div>
                                    <p className="font-semibold">{feedback.nome}</p>
                                    <p className="text-sm text-muted-foreground">{feedback.email}</p>
                                    {feedback.celular !== 'Não informado' && (
                                      <p className="text-sm text-muted-foreground">Tel: {feedback.celular}</p>
                                    )}
                                  </div>
                                  <div className="text-right text-sm text-muted-foreground">
                                    <p>{feedback.unidade}</p>
                                    <p>{new Date(feedback.data).toLocaleDateString('pt-BR')}</p>
                                  </div>
                                </div>
                                <div className="border-t pt-3">
                                  <p className="text-sm whitespace-pre-wrap">{feedback.sugestoes}</p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {paginaAtual < totalPaginas && (
              <div className="flex justify-center mt-6">
                <Button
                  onClick={carregarMaisDados}
                  disabled={carregandoPagina}
                  variant="outline"
                >
                  {carregandoPagina ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Carregando...
                    </>
                  ) : (
                    `Carregar Mais (Página ${paginaAtual + 1} de ${totalPaginas})`
                  )}
                </Button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default Relatorios;
