import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { ArrowLeft, Plus, Trash2, Save } from 'lucide-react';

interface Pergunta {
  id: string;
  texto: string;
  tipo: 'nota' | 'multipla' | 'texto';
  opcoes?: string[];
}

const NovaPesquisa = () => {
  const navigate = useNavigate();
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [perguntas, setPerguntas] = useState<Pergunta[]>([
    { id: '1', texto: '', tipo: 'nota' }
  ]);

  const adicionarPergunta = () => {
    const novaId = (perguntas.length + 1).toString();
    setPerguntas([...perguntas, { id: novaId, texto: '', tipo: 'nota' }]);
  };

  const removerPergunta = (id: string) => {
    if (perguntas.length > 1) {
      setPerguntas(perguntas.filter(p => p.id !== id));
    }
  };

  const atualizarPergunta = (id: string, campo: keyof Pergunta, valor: any) => {
    setPerguntas(perguntas.map(p => 
      p.id === id ? { ...p, [campo]: valor } : p
    ));
  };

  const salvarPesquisa = () => {
    if (!titulo) {
      toast.error('Por favor, preencha o título da pesquisa');
      return;
    }

    const perguntasVazias = perguntas.filter(p => !p.texto);
    if (perguntasVazias.length > 0) {
      toast.error('Por favor, preencha todas as perguntas');
      return;
    }

    // Salvar no localStorage (temporário)
    const pesquisas = JSON.parse(localStorage.getItem('pesquisas') || '[]');
    const novaPesquisa = {
      id: Date.now().toString(),
      titulo,
      descricao,
      perguntas,
      dataCriacao: new Date().toISOString(),
      ativa: true
    };
    pesquisas.push(novaPesquisa);
    localStorage.setItem('pesquisas', JSON.stringify(pesquisas));

    toast.success('Pesquisa criada com sucesso!');
    navigate('/pesquisas/lista');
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
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">Nova Pesquisa de Qualidade</h1>
            <p className="text-muted-foreground">
              Configure sua pesquisa com perguntas personalizadas
            </p>
          </div>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Informações da Pesquisa</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="titulo">Título da Pesquisa *</Label>
                <Input
                  id="titulo"
                  placeholder="Ex: Pesquisa de Satisfação - Novembro 2025"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="descricao">Descrição</Label>
                <Textarea
                  id="descricao"
                  placeholder="Descreva o objetivo desta pesquisa..."
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Perguntas</CardTitle>
                <Button onClick={adicionarPergunta} size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar Pergunta
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {perguntas.map((pergunta, index) => (
                <div key={pergunta.id} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Pergunta {index + 1}</Label>
                    {perguntas.length > 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removerPergunta(pergunta.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    )}
                  </div>
                  
                  <Input
                    placeholder="Digite sua pergunta"
                    value={pergunta.texto}
                    onChange={(e) => atualizarPergunta(pergunta.id, 'texto', e.target.value)}
                  />
                  
                  <div className="space-y-2">
                    <Label>Tipo de Resposta</Label>
                    <Select
                      value={pergunta.tipo}
                      onValueChange={(value) => atualizarPergunta(pergunta.id, 'tipo', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="nota">Nota (0-10)</SelectItem>
                        <SelectItem value="multipla">Múltipla Escolha</SelectItem>
                        <SelectItem value="texto">Texto Livre</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button onClick={salvarPesquisa} className="flex-1">
              <Save className="h-4 w-4 mr-2" />
              Salvar Pesquisa
            </Button>
            <Button variant="outline" onClick={() => navigate('/pesquisas')}>
              Cancelar
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default NovaPesquisa;
