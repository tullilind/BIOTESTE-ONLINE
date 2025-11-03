import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { saveSession } from '@/lib/auth';
import { Loader2, ShieldCheck, ArrowLeft } from 'lucide-react';
import { User } from '@/lib/api';

const Login2FA = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [codigo, setCodigo] = useState('');
  
  const user = location.state?.user as User;
  const codigoEsperado = location.state?.codigo as string;

  if (!user || !codigoEsperado) {
    navigate('/login');
    return null;
  }

  const handleVerificar = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!codigo) {
      toast.error('Por favor, digite o código recebido');
      return;
    }

    setLoading(true);

    try {
      if (codigo === codigoEsperado) {
        saveSession(user);
        toast.success('Código verificado! Bem-vindo ao sistema!');
        navigate('/dashboard');
      } else {
        toast.error('Código incorreto. Verifique e tente novamente.');
        setCodigo('');
      }
    } catch (error) {
      console.error('Verification error:', error);
      toast.error('Erro ao verificar código');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-primary p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto w-16 h-16 bg-primary rounded-full flex items-center justify-center mb-4">
            <ShieldCheck className="h-8 w-8 text-primary-foreground" />
          </div>
          <CardTitle className="text-2xl font-bold">Verificação de Segurança</CardTitle>
          <CardDescription>
            Enviamos um código de 4 dígitos para o e-mail <strong>{user.email}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleVerificar} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="codigo">Código de Verificação</Label>
              <Input
                id="codigo"
                type="text"
                placeholder="0000"
                maxLength={4}
                value={codigo}
                onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))}
                disabled={loading}
                className="text-center text-2xl tracking-widest"
              />
            </div>
            
            <div className="bg-accent/10 border border-accent rounded-lg p-4">
              <p className="text-sm text-muted-foreground">
                <strong>Dica:</strong> Verifique sua caixa de entrada e spam. O código expira em 15 minutos.
              </p>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Verificando...
                </>
              ) : (
                <>
                  <ShieldCheck className="mr-2 h-4 w-4" />
                  Verificar Código
                </>
              )}
            </Button>

            <Button 
              type="button" 
              variant="ghost" 
              className="w-full" 
              onClick={() => navigate('/login')}
              disabled={loading}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar ao Login
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login2FA;
