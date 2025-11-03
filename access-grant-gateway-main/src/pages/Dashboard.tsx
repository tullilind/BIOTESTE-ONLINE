import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { getSession, isAdmin } from '@/lib/auth';
import { User, databaseApi } from '@/lib/api';
import { 
  FileText, 
  Users, 
  BarChart3, 
  Settings, 
  ClipboardList,
  Eye,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  Building2
} from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [totalRespostas, setTotalRespostas] = useState(0);
  const [unidadesData, setUnidadesData] = useState<{ [key: string]: number }>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const session = getSession();
    if (session) {
      setUser(session.user);
      setIsAdminUser(isAdmin(session.user));
    }
  }, []);

  useEffect(() => {
    const carregarDados = async () => {
      try {
        setLoading(true);
        const response = await databaseApi.getPaginated(1, 200);
        
        if (response.success && response.data) {
          // Filtra respostas válidas (que tenham pelo menos uma nota)
          let respostasValidas = response.data.filter(item => {
            const itemAny = item as any;
            const temNota = Object.keys(itemAny).some(key => 
              key.startsWith('nota') && itemAny[key] && String(itemAny[key]).trim() !== ''
            );
            return temNota;
          });
          
          // Se for funcionário, filtra apenas pela unidade dele
          if (!isAdminUser && user?.unidade) {
            respostasValidas = respostasValidas.filter(item => {
              const itemAny = item as any;
              const unidade = itemAny.unidades || itemAny.unidade || itemAny.nome_unidade || '';
              return unidade === user.unidade;
            });
          }
          
          setTotalRespostas(respostasValidas.length);
          
          // Agrupa por unidade
          const unidades: { [key: string]: number } = {};
          respostasValidas.forEach(item => {
            const itemAny = item as any;
            const unidade = itemAny.unidades || itemAny.unidade || itemAny.nome_unidade || 'Sem Unidade';
            if (unidade && unidade.trim() !== '') {
              unidades[unidade] = (unidades[unidade] || 0) + 1;
            }
          });
          
          setUnidadesData(unidades);
        }
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
      } finally {
        setLoading(false);
      }
    };
    
    carregarDados();
  }, [isAdminUser, user]);

  const menuItems = [
    {
      title: 'Novo Atendimento',
      description: 'Cadastrar novo atendimento',
      icon: ClipboardList,
      path: '/atendimentos/novo',
      adminOnly: false,
    },
    {
      title: 'Atendimentos',
      description: 'Ver lista de atendimentos',
      icon: Eye,
      path: '/atendimentos',
      adminOnly: false,
    },
    {
      title: 'Pesquisas',
      description: 'Gerenciar pesquisas',
      icon: FileText,
      path: '/pesquisas',
      adminOnly: true,
    },
    {
      title: 'Relatórios',
      description: 'Visualizar relatórios',
      icon: BarChart3,
      path: '/relatorios',
      adminOnly: true,
    },
    {
      title: 'Usuários',
      description: 'Gerenciar usuários',
      icon: Users,
      path: '/usuarios',
      adminOnly: true,
    },
    {
      title: 'Configurações',
      description: 'Configurar sistema',
      icon: Settings,
      path: '/configuracoes',
      adminOnly: true,
    },
  ];

  const filteredMenuItems = menuItems.filter(item => !item.adminOnly || isAdminUser);

  const stats = [
    {
      title: 'Pesquisas Respondidas',
      value: loading ? '...' : totalRespostas.toString(),
      change: '',
      trend: 'neutral' as const,
      icon: FileText,
    },
    {
      title: 'Unidades Ativas',
      value: loading ? '...' : Object.keys(unidadesData).length.toString(),
      change: '',
      trend: 'neutral' as const,
      icon: Building2,
    },
  ];

  return (
    <>
      {/* Page Heading */}
      <div className="flex flex-wrap justify-between gap-3 mb-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold leading-tight tracking-tight">
            Bem-vindo, {user?.nome_completo?.split(' ')[0]}!
          </h1>
          <p className="text-base text-muted-foreground">
            Aqui está uma visão geral da atividade do sistema.
          </p>
        </div>
      </div>

      {/* Stats Grid - Apenas para Admin */}
      {isAdminUser && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title} className="border border-border bg-card">
                <CardHeader className="flex flex-col gap-2 p-6">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-muted-foreground">
                      {stat.title}
                    </p>
                    <Icon className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <p className="text-3xl font-bold leading-tight tracking-tight">
                    {stat.value}
                  </p>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      )}

      {/* Segmentação por Unidade - Apenas para Admin */}
      {isAdminUser && !loading && Object.keys(unidadesData).length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold mb-4">Respostas por Unidade</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Object.entries(unidadesData)
              .sort((a, b) => b[1] - a[1])
              .map(([unidade, quantidade]) => (
                <Card key={unidade} className="border border-border bg-card">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base font-semibold">{unidade}</CardTitle>
                      <Building2 className="h-5 w-5 text-primary" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-baseline gap-2">
                      <p className="text-3xl font-bold">{quantidade}</p>
                      <p className="text-sm text-muted-foreground">
                        {((quantidade / totalRespostas) * 100).toFixed(1)}%
                      </p>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {quantidade === 1 ? 'resposta' : 'respostas'}
                    </p>
                  </CardContent>
                </Card>
              ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="mb-6">
        <h2 className="text-xl font-bold mb-4">Acesso Rápido</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMenuItems.map((item) => {
          const Icon = item.icon;
          return (
            <Card 
              key={item.path}
              className="cursor-pointer hover:shadow-lg hover:border-primary/50 transition-all duration-200 hover:scale-[1.02] border border-border bg-card"
              onClick={() => navigate(item.path)}
            >
              <CardHeader className="p-6">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-lg mb-1">{item.title}</CardTitle>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </CardHeader>
            </Card>
          );
        })}
      </div>

    </>
  );
};

export default Dashboard;
