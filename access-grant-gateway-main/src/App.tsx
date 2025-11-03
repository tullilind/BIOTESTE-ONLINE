import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthGuard } from "./components/AuthGuard";
import AppLayout from "./components/AppLayout";
import Login from "./pages/Login";
import Login2FA from "./pages/Login2FA";
import Dashboard from "./pages/Dashboard";
import Atendimentos from "./pages/Atendimentos";
import NovoAtendimento from "./pages/NovoAtendimento";
import Usuarios from "./pages/Usuarios";
import Pesquisas from "./pages/Pesquisas";
import NovaPesquisa from "./pages/NovaPesquisa";
import ListaPesquisas from "./pages/ListaPesquisas";
import EnviarFeedback from "./pages/EnviarFeedback";
import Relatorios from "./pages/Relatorios";
import Configuracoes from "./pages/Configuracoes";
import QRCodeAuth from "./pages/QRCodeAuth";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/login-2fa" element={<Login2FA />} />
          
          {/* Protected routes with AppLayout */}
          <Route 
            element={
              <AuthGuard>
                <AppLayout />
              </AuthGuard>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/atendimentos" element={<Atendimentos />} />
            <Route path="/atendimentos/novo" element={<NovoAtendimento />} />
            <Route path="/qr-auth" element={<QRCodeAuth />} />
            
            {/* Admin routes */}
            <Route 
              path="/usuarios" 
              element={
                <AuthGuard requireAdmin>
                  <Usuarios />
                </AuthGuard>
              } 
            />
            <Route 
              path="/pesquisas" 
              element={
                <AuthGuard requireAdmin>
                  <Pesquisas />
                </AuthGuard>
              } 
            />
            <Route 
              path="/pesquisas/nova" 
              element={
                <AuthGuard requireAdmin>
                  <NovaPesquisa />
                </AuthGuard>
              } 
            />
            <Route 
              path="/pesquisas/lista" 
              element={
                <AuthGuard requireAdmin>
                  <ListaPesquisas />
                </AuthGuard>
              } 
            />
            <Route 
              path="/pesquisas/feedback" 
              element={
                <AuthGuard requireAdmin>
                  <EnviarFeedback />
                </AuthGuard>
              } 
            />
            <Route 
              path="/relatorios" 
              element={
                <AuthGuard requireAdmin>
                  <Relatorios />
                </AuthGuard>
              } 
            />
            <Route 
              path="/configuracoes" 
              element={
                <AuthGuard requireAdmin>
                  <Configuracoes />
                </AuthGuard>
              } 
            />
          </Route>
          
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
