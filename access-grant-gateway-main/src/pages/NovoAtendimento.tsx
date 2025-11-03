import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { ArrowLeft, Save } from 'lucide-react';
import { atendimentosApi, userApi } from '@/lib/api';
import { getSession } from '@/lib/auth';

const NovoAtendimento = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [atendenteNome, setAtendenteNome] = useState('');
  const [unidadesDisponiveis, setUnidadesDisponiveis] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    nome_cliente: '',
    celular_cliente: '',
    nome_unidade: '',
    data_resultado: '',
  });

  useEffect(() => {
    const session = getSession();
    if (session) {
      setAtendenteNome(session.user.nome_completo);
      setFormData(prev => ({ ...prev, nome_unidade: session.user.unidade || '' }));
      loadUnidades();
    }
  }, []);

  const loadUnidades = async () => {
    try {
      const response = await userApi.listUsers();
      if (response.status === 'sucesso') {
        const unidades = [...new Set(
          response.dados
            .map((user: any) => user.unidade)
            .filter(Boolean)
        )].sort();
        setUnidadesDisponiveis(unidades as string[]);
      }
    } catch (error) {
      console.error('Erro ao carregar unidades:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.nome_cliente || !formData.celular_cliente) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    setLoading(true);

    try {
      const response = await atendimentosApi.registrar({
        nome_cliente: formData.nome_cliente,
        celular_cliente: formData.celular_cliente,
        nome_unidade: formData.nome_unidade,
        nome_atendente: atendenteNome,
        data_resultado: formData.data_resultado,
      });
      
      if (response.status === 'sucesso') {
        toast.success('Atendimento registrado com sucesso!');
        navigate('/atendimentos');
      } else {
        toast.error(response.mensagem || 'Erro ao registrar atendimento');
      }
    } catch (error) {
      toast.error('Erro ao conectar com o servidor');
    } finally {
      setLoading(false);
    }
  };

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

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Novo Atendimento</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nome_cliente">Nome do Cliente *</Label>
                <Input
                  id="nome_cliente"
                  value={formData.nome_cliente}
                  onChange={(e) => setFormData({ ...formData, nome_cliente: e.target.value })}
                  placeholder="Digite o nome completo"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="celular_cliente">Celular do Cliente *</Label>
                <Input
                  id="celular_cliente"
                  type="tel"
                  value={formData.celular_cliente}
                  onChange={(e) => setFormData({ ...formData, celular_cliente: e.target.value })}
                  placeholder="11999998888"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="nome_unidade">Unidade (Preenchido Automaticamente)</Label>
                <Select 
                  value={formData.nome_unidade} 
                  onValueChange={(value) => setFormData({ ...formData, nome_unidade: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a unidade" />
                  </SelectTrigger>
                  <SelectContent>
                    {unidadesDisponiveis.map((unidade) => (
                      <SelectItem key={unidade} value={unidade}>
                        {unidade}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="atendente">Atendente</Label>
                <Input
                  id="atendente"
                  value={atendenteNome}
                  disabled
                  className="bg-muted"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="data_resultado">Data Prevista do Resultado</Label>
                <Input
                  id="data_resultado"
                  type="date"
                  value={formData.data_resultado}
                  onChange={(e) => setFormData({ ...formData, data_resultado: e.target.value })}
                />
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => navigate('/atendimentos')} className="flex-1">
                  Cancelar
                </Button>
                <Button type="submit" disabled={loading} className="flex-1">
                  <Save className="h-4 w-4 mr-2" />
                  {loading ? 'Salvando...' : 'Salvar'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default NovoAtendimento;
