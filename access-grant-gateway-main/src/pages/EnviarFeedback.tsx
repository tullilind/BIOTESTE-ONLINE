import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { ArrowLeft, Send, Loader2 } from 'lucide-react';
import { feedbackApi } from '@/lib/api';

const EnviarFeedback = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    nome: '',
    mensagem: '',
    titulo_pesquisa: '',
    data_pesquisa: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.email) {
      toast.error('E-mail é obrigatório');
      return;
    }

    // Validação básica de e-mail
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('E-mail inválido');
      return;
    }

    setLoading(true);

    try {
      const response = await feedbackApi.enviar(formData);
      
      if (response.status === 'sucesso') {
        toast.success('Feedback enviado com sucesso!');
        setFormData({
          email: '',
          nome: '',
          mensagem: '',
          titulo_pesquisa: '',
          data_pesquisa: '',
        });
      } else {
        toast.error(response.mensagem || 'Erro ao enviar feedback');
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
          <Button variant="ghost" onClick={() => navigate('/pesquisas')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Enviar Feedback de Pesquisa</CardTitle>
            <CardDescription>
              Envie um e-mail personalizado com feedback sobre a pesquisa realizada
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">E-mail do Destinatário *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="usuario@email.com"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  O feedback será enviado para este e-mail
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="nome">Nome do Usuário</Label>
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  placeholder="João Silva (opcional)"
                />
                <p className="text-xs text-muted-foreground">
                  Se não informado, será usado "Usuário"
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="mensagem">Mensagem Personalizada</Label>
                <Textarea
                  id="mensagem"
                  value={formData.mensagem}
                  onChange={(e) => setFormData({ ...formData, mensagem: e.target.value })}
                  placeholder="Digite aqui sua mensagem de feedback... (opcional)"
                  className="min-h-[120px]"
                />
                <p className="text-xs text-muted-foreground">
                  Se não informada, será usada a mensagem padrão de agradecimento
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="titulo_pesquisa">Título da Pesquisa</Label>
                <Input
                  id="titulo_pesquisa"
                  value={formData.titulo_pesquisa}
                  onChange={(e) => setFormData({ ...formData, titulo_pesquisa: e.target.value })}
                  placeholder="Ex: Pesquisa de Satisfação 2025 (opcional)"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="data_pesquisa">Data da Pesquisa</Label>
                <Input
                  id="data_pesquisa"
                  value={formData.data_pesquisa}
                  onChange={(e) => setFormData({ ...formData, data_pesquisa: e.target.value })}
                  placeholder="Ex: 01/11/2025 (opcional)"
                />
              </div>

              <div className="pt-4 space-y-2">
                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Enviar Feedback
                    </>
                  )}
                </Button>
              </div>
            </form>

            <div className="mt-6 p-4 bg-accent rounded-lg">
              <h4 className="font-medium mb-2">ℹ️ Sobre o E-mail</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Design profissional em azul e branco</li>
                <li>• Responsivo (funciona em mobile e desktop)</li>
                <li>• Assunto: "📋 Feedback sobre sua pesquisa — Bioteste Online"</li>
                <li>• Área destacada para sua mensagem personalizada</li>
                <li>• Botão de acesso ao site incluído</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default EnviarFeedback;
