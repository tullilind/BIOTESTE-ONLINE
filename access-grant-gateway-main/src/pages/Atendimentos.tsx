import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { atendimentosApi, exportToCSV, Atendimento } from '@/lib/api';
import { getSession, isAdmin } from '@/lib/auth';
import { toast } from 'sonner';
import { ArrowLeft, Download, Filter, Loader2 } from 'lucide-react';

const Atendimentos = () => {
  const navigate = useNavigate();
  const [atendimentos, setAtendimentos] = useState<Atendimento[]>([]);
  const [filteredAtendimentos, setFilteredAtendimentos] = useState<Atendimento[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState('');
  const [resultDateFilter, setResultDateFilter] = useState('');
  const [unitFilter, setUnitFilter] = useState('all');
  const [units, setUnits] = useState<string[]>([]);
  const [isAdminUser, setIsAdminUser] = useState(false);

  useEffect(() => {
    const session = getSession();
    if (session) {
      setIsAdminUser(isAdmin(session.user));
    }
    loadAtendimentos();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [atendimentos, dateFilter, resultDateFilter, unitFilter]);

  const loadAtendimentos = async () => {
    try {
      const session = getSession();
      const response = await atendimentosApi.listar(500);
      if (response.status === 'sucesso' && Array.isArray(response.dados)) {
        let dados = response.dados as Atendimento[];
        
        // Se for funcionário, filtra apenas pela unidade dele
        if (session && !isAdmin(session.user) && session.user.unidade) {
          dados = dados.filter(a => a.nome_unidade === session.user.unidade);
        }
        
        setAtendimentos(dados);
        const uniqueUnits = [...new Set(dados.map(a => a.nome_unidade).filter(Boolean))];
        setUnits(uniqueUnits);
      } else {
        toast.error('Erro ao carregar atendimentos');
      }
    } catch (error) {
      toast.error('Erro ao conectar com o servidor');
    } finally {
      setLoading(false);
    }
  };

  const formatarData = (dataString: string) => {
    if (!dataString) return '';
    try {
      const data = new Date(dataString);
      return data.toLocaleDateString('pt-BR');
    } catch {
      return dataString;
    }
  };

  const compararData = (dataString: string, filtroData: string) => {
    if (!dataString || !filtroData) return false;
    try {
      const data = new Date(dataString);
      const filtro = new Date(filtroData);
      // Comparar apenas a data (ignorar hora)
      return data.toDateString() === filtro.toDateString();
    } catch {
      return false;
    }
  };

  const applyFilters = () => {
    let filtered = [...atendimentos];

    if (dateFilter) {
      filtered = filtered.filter(a => 
        compararData(a.data_registro, dateFilter)
      );
    }

    if (resultDateFilter) {
      filtered = filtered.filter(a => 
        a.data_resultado && compararData(a.data_resultado, resultDateFilter)
      );
    }

    if (unitFilter !== 'all') {
      filtered = filtered.filter(a => a.nome_unidade === unitFilter);
    }

    setFilteredAtendimentos(filtered);
  };

  const handleExportCSV = () => {
    if (filteredAtendimentos.length === 0) {
      toast.error('Nenhum dado para exportar');
      return;
    }

    const dataToExport = filteredAtendimentos.map(a => ({
      ID: a.id,
      'Data Registro': a.data_registro,
      'Data Resultado': a.data_resultado || '',
      'Nome Cliente': a.nome_cliente,
      'Celular': a.celular_cliente,
      'Unidade': a.nome_unidade || '',
      'Atendente': a.nome_atendente || '',
    }));

    exportToCSV(dataToExport, `atendimentos_${new Date().toISOString().split('T')[0]}.csv`);
    toast.success('Arquivo CSV exportado com sucesso!');
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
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
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Atendimentos</CardTitle>
              <div className="flex gap-2">
                <Button onClick={handleExportCSV} variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Exportar CSV
                </Button>
                <Button onClick={() => navigate('/atendimentos/novo')}>
                  Novo Atendimento
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="space-y-2">
                <Label htmlFor="dateFilter">Data de Registro</Label>
                <Input
                  id="dateFilter"
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  placeholder="Filtrar por data de registro"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="resultDateFilter">Data de Resultado</Label>
                <Input
                  id="resultDateFilter"
                  type="date"
                  value={resultDateFilter}
                  onChange={(e) => setResultDateFilter(e.target.value)}
                  placeholder="Filtrar por data de resultado"
                />
              </div>
              {isAdminUser && (
                <div className="space-y-2">
                  <Label htmlFor="unitFilter">Unidade</Label>
                  <Select value={unitFilter} onValueChange={setUnitFilter}>
                    <SelectTrigger id="unitFilter">
                      <SelectValue placeholder="Filtrar por unidade" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas as unidades</SelectItem>
                      {units.map(unit => (
                        <SelectItem key={unit} value={unit}>{unit}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Nome Cliente</TableHead>
                    <TableHead>Celular</TableHead>
                    <TableHead>Unidade</TableHead>
                    <TableHead>Atendente</TableHead>
                    <TableHead>Data Registro</TableHead>
                    <TableHead>Data Resultado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAtendimentos.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground">
                        Nenhum atendimento encontrado
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredAtendimentos.map((atendimento) => (
                      <TableRow key={atendimento.id}>
                        <TableCell className="font-medium">#{atendimento.id}</TableCell>
                        <TableCell className="font-medium">{atendimento.nome_cliente}</TableCell>
                        <TableCell>{atendimento.celular_cliente}</TableCell>
                        <TableCell>{atendimento.nome_unidade || '-'}</TableCell>
                        <TableCell>{atendimento.nome_atendente || '-'}</TableCell>
                        <TableCell>{formatarData(atendimento.data_registro)}</TableCell>
                        <TableCell>{formatarData(atendimento.data_resultado) || '-'}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            <div className="mt-4 text-sm text-muted-foreground">
              Mostrando {filteredAtendimentos.length} de {atendimentos.length} atendimentos
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Atendimentos;
