import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { ArrowLeft, QrCode, Smartphone, CheckCircle } from 'lucide-react';
import QRCode from 'qrcode';
import { getSession, saveSession } from '@/lib/auth';

const QRCodeAuth = () => {
  const navigate = useNavigate();
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [codigo, setCodigo] = useState('');
  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState<any>(null);

  useEffect(() => {
    const userSession = getSession();
    if (!userSession) {
      navigate('/login');
      return;
    }
    setSession(userSession);
    gerarQRCode(userSession.user.id);
  }, []);

  const gerarQRCode = async (userId: string) => {
    try {
      // Gerar token único para este login
      const token = `${userId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      // Criar URL do QR Code com informações da sessão
      const qrData = JSON.stringify({
        userId,
        token,
        timestamp: Date.now(),
        app: 'Bioteste Online'
      });

      // Gerar QR Code
      const qrCodeDataUrl = await QRCode.toDataURL(qrData, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });

      setQrCodeUrl(qrCodeDataUrl);
      
      // Salvar token no localStorage para validação
      localStorage.setItem('qr_auth_token', token);
    } catch (error) {
      console.error('Erro ao gerar QR Code:', error);
      toast.error('Erro ao gerar código QR');
    }
  };

  const validarCodigo = async () => {
    if (!codigo) {
      toast.error('Digite o código de verificação');
      return;
    }

    setLoading(true);
    try {
      const storedToken = localStorage.getItem('qr_auth_token');
      
      // Simular validação do código
      // Em produção, isso seria validado no backend
      if (codigo.length === 6) {
        toast.success('Autenticação QR Code realizada com sucesso!');
        
        // Marcar sessão como autenticada via QR
        if (session) {
          const updatedSession = {
            ...session,
            qrAuthenticated: true,
            qrAuthTime: Date.now()
          };
          localStorage.setItem('bioteste_session', JSON.stringify(updatedSession));
        }
        
        setTimeout(() => {
          navigate('/dashboard');
        }, 1000);
      } else {
        toast.error('Código inválido. Tente novamente.');
      }
    } catch (error) {
      toast.error('Erro ao validar código');
    } finally {
      setLoading(false);
    }
  };

  const enviarNovoCodigo = () => {
    if (session) {
      gerarQRCode(session.user.id);
      toast.success('Novo código QR gerado!');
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
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Autenticação QR Code</h1>
          <p className="text-muted-foreground">
            Escaneie o código QR para autenticar sua sessão
          </p>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <QrCode className="h-5 w-5" />
                Código QR
              </CardTitle>
              <CardDescription>
                Escaneie este código com seu aplicativo de autenticação
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center space-y-4">
                {qrCodeUrl ? (
                  <>
                    <div className="p-4 bg-white rounded-lg shadow-md">
                      <img 
                        src={qrCodeUrl} 
                        alt="QR Code" 
                        className="w-64 h-64"
                      />
                    </div>
                    <Button 
                      variant="outline" 
                      onClick={enviarNovoCodigo}
                      className="w-full max-w-xs"
                    >
                      Gerar Novo Código
                    </Button>
                  </>
                ) : (
                  <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="h-5 w-5" />
                Verificação Manual
              </CardTitle>
              <CardDescription>
                Ou digite o código de 6 dígitos recebido
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="codigo">Código de Verificação</Label>
                  <Input
                    id="codigo"
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    maxLength={6}
                    className="text-center text-2xl tracking-widest font-mono"
                  />
                </div>
                <Button 
                  onClick={validarCodigo} 
                  disabled={loading || codigo.length !== 6}
                  className="w-full"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  {loading ? 'Validando...' : 'Validar Código'}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-muted/50">
            <CardContent className="pt-6">
              <div className="space-y-3 text-sm">
                <p className="font-semibold">Como usar:</p>
                <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
                  <li>Abra o aplicativo de autenticação no seu celular</li>
                  <li>Escaneie o código QR exibido acima</li>
                  <li>Digite o código de 6 dígitos gerado</li>
                  <li>Clique em "Validar Código" para completar a autenticação</li>
                </ol>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default QRCodeAuth;
