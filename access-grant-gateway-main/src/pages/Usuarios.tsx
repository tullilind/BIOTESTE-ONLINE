import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { userApi, User } from '@/lib/api';
import { toast } from 'sonner';
import { ArrowLeft, Plus, Loader2, UserPlus, Shield, User as UserIcon, Pencil, KeyRound } from 'lucide-react';

const Usuarios = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [recoverDialogOpen, setRecoverDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  
  const [formData, setFormData] = useState({
    nome_completo: '',
    celular: '',
    senha: '',
    email: '',
    unidade: '',
    acesso_adm: 'false',
  });

  const [editFormData, setEditFormData] = useState({
    nome_completo: '',
    celular: '',
    senha: '',
    email: '',
    unidade: '',
    acesso_adm: 'false',
  });

  const [recoverEmail, setRecoverEmail] = useState('');
  const [unidadesDisponiveis, setUnidadesDisponiveis] = useState<string[]>([]);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await userApi.listUsers();
      if (response.status === 'sucesso') {
        setUsers(response.dados);
        
        // Extrair unidades únicas dos usuários
        const unidades = [...new Set(
          response.dados
            .map((user: any) => user.unidade)
            .filter(Boolean)
        )].sort();
        setUnidadesDisponiveis(unidades as string[]);
      }
    } catch (error) {
      toast.error('Erro ao carregar usuários');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await userApi.addUser(formData);
      if (response.status === 'sucesso') {
        toast.success('Usuário criado com sucesso!');
        setDialogOpen(false);
        setFormData({
          nome_completo: '',
          celular: '',
          senha: '',
          email: '',
          unidade: '',
          acesso_adm: 'false',
        });
        loadUsers();
      } else {
        toast.error(response.mensagem);
      }
    } catch (error) {
      toast.error('Erro ao criar usuário');
    }
  };

  const handleEditClick = (user: User) => {
    setSelectedUser(user);
    setEditFormData({
      nome_completo: user.nome_completo,
      celular: String(user.celular),
      senha: '',
      email: user.email || '',
      unidade: user.unidade || '',
      acesso_adm: user.acesso_adm,
    });
    setEditDialogOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedUser) return;

    try {
      const updateData: any = {
        nome_completo: editFormData.nome_completo,
        celular: editFormData.celular,
        email: editFormData.email,
        unidade: editFormData.unidade,
        acesso_adm: editFormData.acesso_adm,
      };

      if (editFormData.senha) {
        updateData.senha = editFormData.senha;
      }

      const response = await userApi.updateUser(selectedUser.id, updateData);
      if (response.status === 'sucesso') {
        toast.success('Usuário atualizado com sucesso!');
        setEditDialogOpen(false);
        setSelectedUser(null);
        loadUsers();
      } else {
        toast.error(response.mensagem);
      }
    } catch (error) {
      toast.error('Erro ao atualizar usuário');
    }
  };

  const handleRecoverSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await userApi.recuperarSenha(recoverEmail);
      if (response.status === 'sucesso') {
        toast.success(response.mensagem);
        if (response.dados?.token) {
          toast.info(`Token de recuperação: ${response.dados.token}`, { duration: 10000 });
        }
        setRecoverDialogOpen(false);
        setRecoverEmail('');
      } else {
        toast.error(response.mensagem);
      }
    } catch (error) {
      toast.error('Erro ao recuperar senha');
    }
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
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
            <Button variant="outline" onClick={() => setRecoverDialogOpen(true)}>
              <KeyRound className="h-4 w-4 mr-2" />
              Recuperar Senha
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Gerenciar Usuários</CardTitle>
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Novo Usuário
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Criar Novo Usuário</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <Label htmlFor="nome_completo">Nome Completo *</Label>
                      <Input
                        id="nome_completo"
                        value={formData.nome_completo}
                        onChange={(e) => setFormData({ ...formData, nome_completo: e.target.value })}
                        required
                        className="w-full"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="celular">Celular *</Label>
                      <Input
                        id="celular"
                        type="tel"
                        value={formData.celular}
                        onChange={(e) => setFormData({ ...formData, celular: e.target.value })}
                        placeholder="00000000000"
                        required
                        className="w-full"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="senha">Senha *</Label>
                      <Input
                        id="senha"
                        type="password"
                        value={formData.senha}
                        onChange={(e) => setFormData({ ...formData, senha: e.target.value })}
                        required
                        className="w-full"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">E-mail</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="unidade_input">Unidade</Label>
                      <Input
                        id="unidade_input"
                        list="unidades-list"
                        placeholder="Digite ou selecione uma unidade"
                        value={formData.unidade}
                        onChange={(e) => setFormData({ ...formData, unidade: e.target.value })}
                        className="w-full"
                      />
                      {unidadesDisponiveis.length > 0 && (
                        <datalist id="unidades-list">
                          {unidadesDisponiveis.map((unidade) => (
                            <option key={unidade} value={unidade} />
                          ))}
                        </datalist>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="acesso_adm">Tipo de Acesso</Label>
                      <Select 
                        value={formData.acesso_adm} 
                        onValueChange={(value) => setFormData({ ...formData, acesso_adm: value })}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="false">Funcionário</SelectItem>
                          <SelectItem value="true">Administrador</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <Button type="submit" className="w-full">
                      <UserPlus className="h-4 w-4 mr-2" />
                      Criar Usuário
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Celular</TableHead>
                    <TableHead>E-mail</TableHead>
                    <TableHead>Unidade</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.nome_completo}</TableCell>
                      <TableCell>{user.celular}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{user.unidade}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {user.acesso_adm === 'true' ? (
                            <>
                              <Shield className="h-4 w-4 text-primary" />
                              <span className="text-sm font-medium text-primary">Admin</span>
                            </>
                          ) : (
                            <>
                              <UserIcon className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm text-muted-foreground">Funcionário</span>
                            </>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditClick(user)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Edit User Dialog */}
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Editar Usuário</DialogTitle>
              <DialogDescription>Atualize os dados do usuário</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleEditSubmit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="edit_nome_completo">Nome Completo *</Label>
                <Input
                  id="edit_nome_completo"
                  value={editFormData.nome_completo}
                  onChange={(e) => setEditFormData({ ...editFormData, nome_completo: e.target.value })}
                  required
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit_celular">Celular *</Label>
                <Input
                  id="edit_celular"
                  type="tel"
                  value={editFormData.celular}
                  onChange={(e) => setEditFormData({ ...editFormData, celular: e.target.value })}
                  required
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit_senha">Nova Senha (deixe em branco para não alterar)</Label>
                <Input
                  id="edit_senha"
                  type="password"
                  value={editFormData.senha}
                  onChange={(e) => setEditFormData({ ...editFormData, senha: e.target.value })}
                  placeholder="Digite apenas se quiser alterar"
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit_email">E-mail</Label>
                <Input
                  id="edit_email"
                  type="email"
                  value={editFormData.email}
                  onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit_unidade_input">Unidade</Label>
                <Input
                  id="edit_unidade_input"
                  list="edit-unidades-list"
                  placeholder="Digite ou selecione uma unidade"
                  value={editFormData.unidade}
                  onChange={(e) => setEditFormData({ ...editFormData, unidade: e.target.value })}
                  className="w-full"
                />
                {unidadesDisponiveis.length > 0 && (
                  <datalist id="edit-unidades-list">
                    {unidadesDisponiveis.map((unidade) => (
                      <option key={unidade} value={unidade} />
                    ))}
                  </datalist>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit_acesso_adm">Tipo de Acesso</Label>
                <Select 
                  value={editFormData.acesso_adm} 
                  onValueChange={(value) => setEditFormData({ ...editFormData, acesso_adm: value })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="false">Funcionário</SelectItem>
                    <SelectItem value="true">Administrador</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button type="submit" className="w-full">
                <Pencil className="h-4 w-4 mr-2" />
                Salvar Alterações
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* Recover Password Dialog */}
        <Dialog open={recoverDialogOpen} onOpenChange={setRecoverDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Recuperar Senha</DialogTitle>
              <DialogDescription>
                Digite o e-mail do usuário para enviar o token de recuperação
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleRecoverSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="recover_email">E-mail</Label>
                <Input
                  id="recover_email"
                  type="email"
                  value={recoverEmail}
                  onChange={(e) => setRecoverEmail(e.target.value)}
                  placeholder="usuario@exemplo.com"
                  required
                />
              </div>
              <Button type="submit" className="w-full">
                <KeyRound className="h-4 w-4 mr-2" />
                Enviar Token
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
};

export default Usuarios;
