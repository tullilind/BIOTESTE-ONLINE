import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { getSession, clearSession, isAdmin } from '@/lib/auth';
import { User } from '@/lib/api';
import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  BarChart3, 
  Settings, 
  ClipboardList,
  Eye,
  Menu,
  Bell,
  Search,
  LogOut,
  Microscope,
  ChevronLeft
} from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { cn } from '@/lib/utils';

const AppLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<User | null>(null);
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    const session = getSession();
    if (session) {
      setUser(session.user);
      setIsAdminUser(isAdmin(session.user));
    }
  }, []);

  const handleLogout = () => {
    clearSession();
    navigate('/login');
  };

  const menuItems = [
    {
      title: 'Dashboard',
      icon: LayoutDashboard,
      path: '/dashboard',
      adminOnly: false,
    },
    {
      title: 'Novo Atendimento',
      icon: ClipboardList,
      path: '/atendimentos/novo',
      adminOnly: false,
    },
    {
      title: 'Atendimentos',
      icon: Eye,
      path: '/atendimentos',
      adminOnly: false,
    },
    {
      title: 'Pesquisas',
      icon: FileText,
      path: '/pesquisas',
      adminOnly: true,
    },
    {
      title: 'Relatórios',
      icon: BarChart3,
      path: '/relatorios',
      adminOnly: true,
    },
    {
      title: 'Usuários',
      icon: Users,
      path: '/usuarios',
      adminOnly: true,
    },
    {
      title: 'Configurações',
      icon: Settings,
      path: '/configuracoes',
      adminOnly: true,
    },
  ];

  const filteredMenuItems = menuItems.filter(item => !item.adminOnly || isAdminUser);

  const isActivePath = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <div className="relative flex min-h-screen w-full">
      {/* Sidebar */}
      <aside 
        className={cn(
          "flex flex-col bg-card border-r border-border sticky top-0 h-screen transition-all duration-300",
          sidebarCollapsed ? "w-16" : "w-64"
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 h-16 px-4 border-b border-border">
          <div className="text-primary w-7 h-7 flex items-center justify-center">
            <Microscope className="w-7 h-7" />
          </div>
          {!sidebarCollapsed && (
            <h2 className="text-lg font-bold leading-tight tracking-tight">
              Bioteste online
            </h2>
          )}
        </div>

        {/* User Info */}
        <div className="flex flex-col p-4">
          <div className="flex gap-3 items-center">
            <div className="bg-primary/10 rounded-full w-10 h-10 flex items-center justify-center flex-shrink-0">
              <span className="text-primary font-bold text-sm">
                {user?.nome_completo?.charAt(0).toUpperCase()}
              </span>
            </div>
            {!sidebarCollapsed && (
              <div className="flex flex-col min-w-0">
                <h3 className="text-sm font-medium leading-none truncate">
                  {user?.nome_completo}
                </h3>
                <p className="text-xs text-muted-foreground truncate">
                  {isAdminUser ? 'Administrador' : 'Funcionário'}
                </p>
              </div>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex flex-col gap-1 mt-6">
            {filteredMenuItems.map((item) => {
              const Icon = item.icon;
              const active = isActivePath(item.path);
              
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-left",
                    active 
                      ? "bg-primary/10 text-primary" 
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                  title={sidebarCollapsed ? item.title : undefined}
                >
                  <Icon className={cn("flex-shrink-0", sidebarCollapsed ? "w-5 h-5" : "w-5 h-5")} />
                  {!sidebarCollapsed && (
                    <span className="text-sm font-medium">{item.title}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Collapse Button */}
        <div className="mt-auto p-4 border-t border-border">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="w-full justify-start"
          >
            <ChevronLeft className={cn(
              "h-5 w-5 transition-transform",
              sidebarCollapsed && "rotate-180"
            )} />
            {!sidebarCollapsed && (
              <span className="ml-2 text-sm">Recolher</span>
            )}
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        {/* Top Navigation Bar */}
        <header className="flex items-center justify-between whitespace-nowrap border-b border-border px-6 lg:px-10 py-3 sticky top-0 bg-background/80 backdrop-blur-sm z-10">
          <div className="flex items-center gap-4 flex-1">
            <div className="hidden md:flex flex-1 max-w-md">
              <div className="flex w-full items-stretch rounded-lg border border-input bg-card overflow-hidden">
                <div className="flex items-center justify-center px-3 text-muted-foreground">
                  <Search className="h-4 w-4" />
                </div>
                <Input
                  placeholder="Buscar..."
                  className="border-0 rounded-none focus-visible:ring-0 h-10"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full"
            >
              <Bell className="h-5 w-5" />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="hidden sm:flex"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sair
            </Button>

            <div className="bg-primary/10 rounded-full w-10 h-10 flex items-center justify-center">
              <span className="text-primary font-bold text-sm">
                {user?.nome_completo?.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-6 lg:p-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AppLayout;
