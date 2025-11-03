import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, FileText, BarChart3, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface Pesquisa {
  id: string;
  titulo: string;
  descricao: string;
  perguntas: any[];
  dataCriacao: string;
  ativa: boolean;
}

const ListaPesquisas = () => {
  const navigate = useNavigate();
  const [pesquisas, setPesquisas] = useState<Pesquisa[]>([]);

  useEffect(() => {
    carregarPesquisas();
  }, []);

  const carregarPesquisas = async () => {
    try {
      // Busca dados reais da API do banco de dados
      const response = await fetch('https://script.google.com/macros/s/AKfycbynOTZfTdeHl4ScJPbij4qCD4fKneivjBmrD3PWX3P5QhPKwGbBFc9gglC38KRAE7GM/exec?key=1526');
      const result = await response.json();
      
      if (result.success && result.data) {
        // Agrupa por "Título da pesquisa" para criar lista de pesquisas únicas
        const pesquisasMap = new Map();
        
        result.data.forEach((item: any) => {
          const titulo = item['Título da pesquisa'] || item.titulo_pesquisa || 'Pesquisa sem título';
          const dataCriacao = item['Data pesquisa'] || item.data_registro || item.created_at;
          
          if (!pesquisasMap.has(titulo)) {
            pesquisasMap.set(titulo, {
              id: titulo.replace(/\s/g, '_'),
              titulo,
              descricao: `Pesquisa de qualidade - ${item.unidades || item.unidade || 'Todas as unidades'}`,
              perguntas: [],
              dataCriacao,
              ativa: true,
              totalRespostas: 0
            });
          }
          
          pesquisasMap.get(titulo).totalRespostas++;
        });
        
        setPesquisas(Array.from(pesquisasMap.values()));
      }
    } catch (error) {
      console.error('Erro ao carregar pesquisas:', error);
      toast.error('Erro ao carregar pesquisas da API');
    }
  };

  const excluirPesquisa = (id: string) => {
    toast.info('As pesquisas vêm da API e não podem ser excluídas daqui');
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <Button variant="ghost" onClick={() => navigate('/pesquisas')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Pesquisas Cadastradas</h1>
          <p className="text-muted-foreground">
            Gerencie e visualize relatórios das pesquisas de qualidade
          </p>
        </div>

        {pesquisas.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">Nenhuma pesquisa cadastrada</h3>
              <p className="text-muted-foreground mb-4">
                As pesquisas são carregadas automaticamente da API quando houver respostas
              </p>
              <Button onClick={() => navigate('/relatorios')}>
                Ver Relatórios
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {pesquisas.map((pesquisa) => (
              <Card key={pesquisa.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>{pesquisa.titulo}</CardTitle>
                      <CardDescription className="mt-2">
                        {pesquisa.descricao || 'Sem descrição'}
                      </CardDescription>
                    </div>
                    <Badge variant={pesquisa.ativa ? 'default' : 'secondary'}>
                      {pesquisa.ativa ? 'Ativa' : 'Inativa'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="space-y-1 text-sm text-muted-foreground">
                      <p>{(pesquisa as any).totalRespostas || 0} respostas coletadas</p>
                      <p>Primeira resposta em {new Date(pesquisa.dataCriacao).toLocaleDateString('pt-BR')}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/relatorios?pesquisa=${pesquisa.id}`)}
                      >
                        <BarChart3 className="h-4 w-4 mr-2" />
                        Ver Relatório
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => excluirPesquisa(pesquisa.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default ListaPesquisas;
