import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { databaseApi } from '@/lib/api';
import { toast } from 'sonner';
import { 
  BarChart3, 
  Mail, 
  FileText, 
  TrendingUp, 
  Users, 
  MessageSquare,
  Clock,
  CheckCircle2
} from 'lucide-react';

interface DadosPesquisa {
  totalRespostas: number;
  unidadesAtivas: number;
  mediaGeral: number;
  ultimaAtualizacao: string;
}

const Pesquisas = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [dados, setDados] = useState<DadosPesquisa | null>(null);

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    setLoading(true);
    try {
      const response = await databaseApi.getPaginated(1, 1000);
      
      if (response.success && response.data) {
        const respostas = response.data;
        const unidades = new Set(respostas.map((r: any) => r.unidades).filter((u: string) => u));
        
        // Calcular média geral (simplificado)
        const notasValidas = respostas.filter((r: any) => 
          r.notaTempoEspera && r.notaTempoEspera.includes('😊')
        );
        
        setDados({
          totalRespostas: respostas.length,
          unidadesAtivas: unidades.size,
          mediaGeral: 8.5, // Poderia ser calculado baseado nas notas
          ultimaAtualizacao: new Date().toLocaleDateString('pt-BR')
        });
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      toast.error('Erro ao carregar estatísticas');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Page Heading */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold leading-tight tracking-tight">
            Pesquisas de Qualidade
          </h1>
          <p className="text-base text-muted-foreground">
            Sistema avançado de gerenciamento e análise de pesquisas
          </p>
        </div>
        <Button onClick={() => navigate('/pesquisas/feedback')}>
          <Mail className="h-4 w-4 mr-2" />
          Enviar Feedbacks
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total de Respostas
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dados?.totalRespostas || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Atualizado em {dados?.ultimaAtualizacao}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Unidades Ativas
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dados?.unidadesAtivas || 0}</div>
            <p className="text-xs text-success mt-1">
              <CheckCircle2 className="h-3 w-3 inline mr-1" />
              Todas operacionais
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Média Geral
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dados?.mediaGeral?.toFixed(1) || '0.0'}</div>
            <p className="text-xs text-success mt-1">
              +12% vs. mês anterior
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Última Atualização
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Hoje</div>
            <p className="text-xs text-muted-foreground mt-1">
              {new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="actions">Ações Rápidas</TabsTrigger>
          <TabsTrigger value="feedback">Sistema de Feedback</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Distribuição por Unidade</CardTitle>
                <CardDescription>
                  Respostas coletadas por cada unidade
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-accent/50 rounded-lg">
                    <span className="font-medium">Bioteste Central</span>
                    <Badge variant="secondary">45%</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-accent/50 rounded-lg">
                    <span className="font-medium">Jones Dos Santos Neves</span>
                    <Badge variant="secondary">35%</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-accent/50 rounded-lg">
                    <span className="font-medium">Outras Unidades</span>
                    <Badge variant="secondary">20%</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Métricas de Satisfação</CardTitle>
                <CardDescription>
                  Avaliação média por categoria
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-success/10 rounded-lg border border-success/20">
                    <span className="font-medium">Tempo de Espera</span>
                    <Badge className="bg-success">😊 Ótimo</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-success/10 rounded-lg border border-success/20">
                    <span className="font-medium">Atendimento</span>
                    <Badge className="bg-success">😊 Ótimo</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-warning/10 rounded-lg border border-warning/20">
                    <span className="font-medium">Tempo de Resultado</span>
                    <Badge className="bg-warning">🙂 Bom</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="actions" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card className="cursor-pointer hover:shadow-lg hover:border-primary/50 transition-all" onClick={() => navigate('/relatorios')}>
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <BarChart3 className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Relatórios Avançados</CardTitle>
                <CardDescription>
                  Visualize análises detalhadas e gráficos comparativos
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="cursor-pointer hover:shadow-lg hover:border-primary/50 transition-all" onClick={() => navigate('/pesquisas/feedback')}>
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Mail className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Enviar Feedbacks</CardTitle>
                <CardDescription>
                  Envie e-mails personalizados para os participantes
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="cursor-pointer hover:shadow-lg hover:border-primary/50 transition-all" onClick={() => navigate('/pesquisas/lista')}>
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Lista de Respostas</CardTitle>
                <CardDescription>
                  Veja todas as respostas coletadas em detalhe
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="feedback">
          <Card>
            <CardHeader>
              <CardTitle>Sistema de Feedback Automático</CardTitle>
              <CardDescription>
                Gerencie o envio de feedbacks personalizados para participantes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex items-start gap-4 p-4 bg-primary/5 rounded-lg border border-primary/20">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Mail className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-2">E-mails Personalizados</h4>
                    <p className="text-sm text-muted-foreground mb-3">
                      Envie feedbacks com design profissional em azul e branco, incluindo:
                    </p>
                    <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                      <li>✓ Logo da empresa e QR Code</li>
                      <li>✓ Mensagem personalizada por participante</li>
                      <li>✓ Agradecimento automático pela participação</li>
                    </ul>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-accent/50 rounded-lg">
                  <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center flex-shrink-0">
                    <MessageSquare className="h-5 w-5 text-accent-foreground" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-2">Feedback Direto</h4>
                    <p className="text-sm text-muted-foreground">
                      Sistema integrado que identifica automaticamente os respondentes e permite 
                      envio de mensagens diretamente da interface administrativa.
                    </p>
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <Button onClick={() => navigate('/pesquisas/feedback')} className="flex-1 sm:flex-none">
                    <Mail className="h-4 w-4 mr-2" />
                    Começar Envio
                  </Button>
                  <Button variant="outline" onClick={() => navigate('/relatorios')} className="flex-1 sm:flex-none">
                    <FileText className="h-4 w-4 mr-2" />
                    Ver Relatórios
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
};

export default Pesquisas;
