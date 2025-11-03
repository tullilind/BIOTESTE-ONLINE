# Bioteste Online - Sistema de Gerenciamento

Sistema completo de gerenciamento de atendimentos, usuários e pesquisas de qualidade desenvolvido para Bioteste Online.

## 🚀 Funcionalidades

### 🔐 Autenticação e Controle de Acesso
- Login seguro com validação via API do Google Sheets
- Sessão persistente por dispositivo
- Dois níveis de acesso: **Administrador** e **Funcionário**
- Proteção de rotas baseada em permissões

### 👥 Gerenciamento de Usuários (Admin)
- Criar novos usuários com diferentes níveis de acesso
- Visualizar lista completa de usuários
- Definir unidades e permissões
- Sistema de recuperação de senha via email

### 📋 Gestão de Atendimentos
- Registrar novos atendimentos
- Visualizar lista de atendimentos
- Filtros por data e unidade
- Exportação para CSV (para WhatsApp)
- Funcionários: podem registrar e visualizar (não apagar)
- Administradores: acesso completo

### 📊 Pesquisas de Qualidade (Admin)
- Criar e gerenciar pesquisas de satisfação
- Sistema de feedback direto
- Identificação de respondentes
- Limite configurável por pesquisa

### 📈 Relatórios e Análises (Admin)
- Gráficos interativos (linha, barra, pizza)
- Comparativo entre unidades
- Filtros por data e unidade
- Exportação de relatórios com logo da empresa
- Data de emissão e autenticação QR Code
- Visualização de métricas em tempo real

### ⚙️ Configurações (Admin)
- Upload de logo da empresa
- Configuração de nome da empresa
- Configurações de QR Code para relatórios
- Personalização do sistema

## 🎨 Design System

O sistema utiliza um design moderno com:
- **Cor principal**: Azul Bioteste (#0b63d3)
- **Tema**: Claro e escuro
- **Componentes**: shadcn/ui com customizações
- **Responsividade**: Mobile-first
- **Tokens semânticos**: Cores, gradientes e sombras configuráveis

## 🔗 Integração com APIs

O sistema está integrado com 3 APIs do Google Sheets:

### API de Usuários
- Login e autenticação
- CRUD de usuários
- Recuperação de senha

### API de Banco de Dados
- Consulta de atendimentos
- Paginação
- Exportação de dados

### API de Códigos de Acesso
- Envio de códigos por email
- Validação de acesso

## 🛠️ Tecnologias Utilizadas

- **React 18** - Framework principal
- **TypeScript** - Tipagem estática
- **Vite** - Build tool
- **Tailwind CSS** - Estilização
- **shadcn/ui** - Componentes UI
- **React Router** - Roteamento
- **Recharts** - Gráficos
- **Sonner** - Notificações toast

## 📱 Estrutura de Páginas

```
/login              → Página de autenticação
/dashboard          → Dashboard principal (protegida)
/atendimentos       → Lista de atendimentos (protegida)
/atendimentos/novo  → Novo atendimento (protegida)
/usuarios           → Gerenciar usuários (admin)
/pesquisas          → Pesquisas de qualidade (admin)
/relatorios         → Relatórios e gráficos (admin)
/configuracoes      → Configurações do sistema (admin)
```

## 🔒 Segurança

- ✅ Sessões baseadas em device ID único
- ✅ Validação de permissões em todas as rotas
- ✅ Proteção contra acessos não autorizados
- ✅ Senhas com hash SHA-256 + salt (na API)
- ✅ Tokens de recuperação com expiração

## 📊 Funcionalidades de Exportação

### CSV
- Exportação de atendimentos filtrados
- Formato compatível com WhatsApp
- Headers personalizáveis

### Relatórios PDF (futuro)
- Logo da empresa
- Data de emissão
- QR Code de autenticação
- Layout horizontal profissional

## 🎯 Níveis de Acesso

### Funcionário
- ✅ Registrar atendimentos
- ✅ Visualizar atendimentos
- ❌ Apagar atendimentos
- ❌ Gerenciar usuários
- ❌ Acessar relatórios
- ❌ Configurações

### Administrador
- ✅ Todas as funcionalidades de funcionário
- ✅ Criar e gerenciar usuários
- ✅ Apagar atendimentos
- ✅ Gerenciar pesquisas de qualidade
- ✅ Visualizar relatórios completos
- ✅ Acessar configurações do sistema

## 🚀 Como Usar

### Primeiro Acesso
1. Acesse a URL do sistema
2. Use as credenciais de administrador padrão:
   - **Celular**: `00000000000`
   - **Senha**: `admin`
3. No dashboard, clique em "Gerenciar Usuários"
4. Crie novos usuários para sua equipe

### Registrar Atendimento
1. Faça login no sistema
2. Clique em "Registrar Atendimento"
3. Preencha os dados do cliente
4. Selecione a unidade
5. Salve o atendimento

### Exportar para WhatsApp
1. Acesse "Visualizar Atendimentos"
2. Aplique os filtros desejados (data, unidade)
3. Clique em "Exportar CSV"
4. Importe o arquivo no WhatsApp

### Gerar Relatórios
1. Acesse "Relatórios" (apenas admin)
2. Selecione os filtros (unidade, período)
3. Visualize os gráficos interativos
4. Clique em "Exportar Relatório"

## 🔧 Configuração

### Logo da Empresa
1. Acesse "Configurações"
2. Clique em "Logo da Empresa"
3. Faça upload da imagem (PNG/JPG)
4. Salve as alterações

### QR Code nos Relatórios
1. Acesse "Configurações"
2. Vá em "Autenticação QR Code"
3. Configure as opções desejadas
4. Salve

## 📞 Credenciais de Teste

**Administrador Padrão:**
- Celular: `00000000000`
- Senha: `admin`
- Acesso: Administrador
- Unidade: Matriz

## 🎨 Customização

O design system pode ser personalizado editando:
- `src/index.css` - Tokens de cor e estilo
- `tailwind.config.ts` - Configuração do Tailwind
- Os componentes usam os tokens automaticamente

## 📝 Notas Importantes

1. **Sessão por Dispositivo**: Uma vez autenticado, o usuário permanece logado no mesmo dispositivo
2. **Validação Única**: Cada dispositivo precisa autenticar apenas uma vez
3. **Filtros de Data**: Use o formato YYYY-MM-DD para melhores resultados
4. **CSV para WhatsApp**: O arquivo exportado está pronto para importação direta

## 🌐 Deploy

O projeto está configurado para deploy fácil na Lovable:
1. Clique no botão "Publish" no topo direito
2. Seu sistema estará online em segundos
3. Compartilhe o link com sua equipe

## 📈 Próximas Funcionalidades

- [ ] Integração WhatsApp direta
- [ ] Notificações push
- [ ] Chat de suporte interno
- [ ] Backup automático
- [ ] Auditoria de ações
- [ ] Modo offline
- [ ] App mobile nativo

## 🆘 Suporte

Para dúvidas ou problemas:
1. Verifique se está usando a versão mais recente
2. Confirme que as APIs estão respondendo
3. Consulte a documentação das APIs fornecida

---

**Desenvolvido com ❤️ para Bioteste Online**
