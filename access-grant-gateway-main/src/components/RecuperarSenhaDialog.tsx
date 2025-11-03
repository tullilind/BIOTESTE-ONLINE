import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { userApi } from '@/lib/api';
import { Loader2, Mail, Key } from 'lucide-react';

interface RecuperarSenhaDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const RecuperarSenhaDialog = ({ open, onOpenChange }: RecuperarSenhaDialogProps) => {
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'email' | 'token'>('email');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');

  const handleSolicitarToken = async () => {
    if (!email) {
      toast.error('Por favor, informe o e-mail');
      return;
    }

    setLoading(true);
    try {
      const response = await userApi.recuperarSenha(email);
      
      if (response.status === 'sucesso') {
        toast.success('Token enviado para o e-mail!');
        if (response.dados?.token) {
          toast.info(`Seu token é: ${response.dados.token}`);
        }
        setStep('token');
      } else {
        toast.error(response.mensagem || 'Erro ao solicitar recuperação');
      }
    } catch (error) {
      console.error('Erro ao solicitar token:', error);
      toast.error('Erro ao conectar com o servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleResetarSenha = async () => {
    if (!token || !novaSenha || !confirmarSenha) {
      toast.error('Por favor, preencha todos os campos');
      return;
    }

    if (novaSenha !== confirmarSenha) {
      toast.error('As senhas não coincidem');
      return;
    }

    if (novaSenha.length < 4) {
      toast.error('A senha deve ter no mínimo 4 caracteres');
      return;
    }

    setLoading(true);
    try {
      const response = await userApi.resetarSenha(token, novaSenha);
      
      if (response.status === 'sucesso') {
        toast.success('Senha alterada com sucesso!');
        handleClose();
      } else {
        toast.error(response.mensagem || 'Erro ao resetar senha');
      }
    } catch (error) {
      console.error('Erro ao resetar senha:', error);
      toast.error('Erro ao conectar com o servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStep('email');
    setEmail('');
    setToken('');
    setNovaSenha('');
    setConfirmarSenha('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Recuperar Senha</DialogTitle>
          <DialogDescription>
            {step === 'email' 
              ? 'Informe seu e-mail para receber o token de recuperação'
              : 'Digite o token recebido e sua nova senha'
            }
          </DialogDescription>
        </DialogHeader>

        {step === 'email' ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <div className="flex items-stretch rounded-lg border border-input bg-card overflow-hidden focus-within:ring-2 focus-within:ring-ring">
                <div className="flex items-center justify-center px-3 text-muted-foreground bg-card border-r">
                  <Mail className="h-4 w-4" />
                </div>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  className="border-0 rounded-none focus-visible:ring-0"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="token">Token</Label>
              <div className="flex items-stretch rounded-lg border border-input bg-card overflow-hidden focus-within:ring-2 focus-within:ring-ring">
                <div className="flex items-center justify-center px-3 text-muted-foreground bg-card border-r">
                  <Key className="h-4 w-4" />
                </div>
                <Input
                  id="token"
                  type="text"
                  placeholder="Digite o token recebido"
                  value={token}
                  onChange={(e) => setToken(e.target.value.toUpperCase())}
                  disabled={loading}
                  className="border-0 rounded-none focus-visible:ring-0"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Verifique seu e-mail ou a notificação acima
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="novaSenha">Nova Senha</Label>
              <Input
                id="novaSenha"
                type="password"
                placeholder="Digite sua nova senha"
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmarSenha">Confirmar Senha</Label>
              <Input
                id="confirmarSenha"
                type="password"
                placeholder="Digite novamente sua senha"
                value={confirmarSenha}
                onChange={(e) => setConfirmarSenha(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>
        )}

        <DialogFooter className="flex-col sm:flex-row gap-2">
          {step === 'token' && (
            <Button
              variant="outline"
              onClick={() => setStep('email')}
              disabled={loading}
              className="w-full sm:w-auto"
            >
              Voltar
            </Button>
          )}
          <Button
            onClick={step === 'email' ? handleSolicitarToken : handleResetarSenha}
            disabled={loading}
            className="w-full sm:w-auto"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processando...
              </>
            ) : step === 'email' ? (
              <>
                <Mail className="mr-2 h-4 w-4" />
                Enviar Token
              </>
            ) : (
              <>
                <Key className="mr-2 h-4 w-4" />
                Alterar Senha
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
