import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { userApi } from '@/lib/api';
import { RecuperarSenhaDialog } from '@/components/RecuperarSenhaDialog';
import { Loader2, LogIn, Eye, EyeOff, Phone, Lock, Microscope } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [celular, setCelular] = useState('');
  const [senha, setSenha] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [recuperarSenhaOpen, setRecuperarSenhaOpen] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!celular || !senha) {
      toast.error('Por favor, preencha todos os campos');
      return;
    }

    setLoading(true);

    try {
      const response = await userApi.login(celular, senha);
      
      if (response.status === 'sucesso' && response.dados) {
        toast.info('Enviando código de verificação...');
        const codeResponse = await userApi.sendAccessCode(response.dados.email, response.dados.id);
        
        if (codeResponse.status === 'sucesso' && codeResponse.dados?.codigo) {
          toast.success('Código de verificação enviado para seu e-mail!');
          navigate('/login-2fa', { 
            state: { 
              user: response.dados,
              codigo: codeResponse.dados.codigo 
            } 
          });
        } else {
          toast.error('Erro ao enviar código de verificação');
        }
      } else {
        toast.error(response.mensagem || 'Erro ao fazer login');
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error('Erro ao conectar com o servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full">
      {/* Left side - Image Background */}
      <div className="relative hidden lg:flex lg:flex-1 items-center justify-center bg-slate-900 overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1576086213369-97a306d36557?w=1200')"
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/80 to-transparent" />
        <div className="relative z-10 flex flex-col items-center gap-4 text-center px-4">
          <div className="flex items-center gap-3">
            <Microscope className="text-primary w-12 h-12" />
            <h1 className="text-5xl font-black tracking-tighter text-white">Bioteste</h1>
          </div>
          <p className="max-w-md text-lg text-slate-300">
            Sistema avançado de gerenciamento para um futuro mais saudável.
          </p>
        </div>
      </div>

      {/* Right side - Login Form */}
      <div className="flex flex-1 items-center justify-center bg-background p-4 sm:p-8">
        <div className="flex w-full max-w-md flex-col gap-8">
          {/* Mobile Logo */}
          <div className="flex lg:hidden flex-col items-center gap-3 mb-4">
            <div className="flex items-center gap-3">
              <Microscope className="text-primary w-10 h-10" />
              <h1 className="text-3xl font-black tracking-tighter">Bioteste</h1>
            </div>
          </div>

          {/* Form Header */}
          <div className="flex flex-col gap-3">
            <h2 className="text-4xl font-black leading-tight tracking-tight text-foreground">
              Acesse sua conta
            </h2>
            <p className="text-base text-muted-foreground">
              Bem-vindo ao Bioteste online
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="celular" className="text-base font-medium">
                Telefone/Usuário
              </Label>
              <div className="flex items-stretch rounded-lg border border-input bg-card overflow-hidden focus-within:ring-2 focus-within:ring-ring">
                <div className="flex items-center justify-center px-4 text-muted-foreground bg-card border-r">
                  <Phone className="h-5 w-5" />
                </div>
                <Input
                  id="celular"
                  type="tel"
                  placeholder="Digite seu telefone ou usuário"
                  value={celular}
                  onChange={(e) => setCelular(e.target.value)}
                  disabled={loading}
                  className="border-0 rounded-none focus-visible:ring-0 h-14"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="senha" className="text-base font-medium">
                Senha
              </Label>
              <div className="flex items-stretch rounded-lg border border-input bg-card overflow-hidden focus-within:ring-2 focus-within:ring-ring">
                <div className="flex items-center justify-center px-4 text-muted-foreground bg-card border-r">
                  <Lock className="h-5 w-5" />
                </div>
                <Input
                  id="senha"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Digite sua senha"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  disabled={loading}
                  className="border-0 rounded-none focus-visible:ring-0 h-14 border-r-0"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="flex items-center justify-center px-4 text-muted-foreground bg-card border-l hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 text-base font-bold mt-2" 
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Entrando...
                </>
              ) : (
                <>
                  <LogIn className="mr-2 h-5 w-5" />
                  Entrar
                </>
              )}
            </Button>

            <div className="flex justify-between text-sm">
              <button 
                type="button"
                className="font-medium text-primary hover:underline"
                onClick={() => setRecuperarSenhaOpen(true)}
              >
                Esqueceu a senha?
              </button>
              <a 
                href="#" 
                className="font-medium text-primary hover:underline"
                onClick={(e) => {
                  e.preventDefault();
                  toast.info('Entre em contato com o administrador para criar uma conta');
                }}
              >
                Criar uma conta
              </a>
            </div>
          </form>

          {/* Footer */}
          <div className="pt-4 text-center">
            <p className="text-xs text-muted-foreground">
              © 2024 Bioteste Online. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </div>

      <RecuperarSenhaDialog 
        open={recuperarSenhaOpen}
        onOpenChange={setRecuperarSenhaOpen}
      />
    </div>
  );
};

export default Login;
