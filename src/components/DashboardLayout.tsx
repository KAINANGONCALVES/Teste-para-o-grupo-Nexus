import React, { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Home, Users, ArrowDownCircle, ArrowUpCircle, RefreshCw, Menu, X, LogOut, History, Phone, AlertTriangle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog';

const navItems = [
  { label: 'Home', path: '/home', icon: Home },
  { label: 'Usuários', path: '/home/users', icon: Users },
  { label: 'Movimentações', path: '/home/movements', icon: History },
  { label: 'Depósito', path: '/home/deposit', icon: ArrowDownCircle },
  { label: 'Saque', path: '/home/withdraw', icon: ArrowUpCircle },
  { label: 'Conversão', path: '/home/conversion', icon: RefreshCw },
];

const DashboardLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) =>
    path === '/home' ? location.pathname === '/home' : location.pathname.startsWith(path);

  return (
    <div className="flex min-h-screen">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-30 bg-foreground/30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-sidebar transition-transform lg:static lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-primary">
            <span className="text-lg font-bold text-sidebar-primary-foreground">₿</span>
          </div>
          <span className="text-lg font-bold text-sidebar-primary-foreground">CryptoDash</span>
          <button className="ml-auto lg:hidden" onClick={() => setSidebarOpen(false)}>
            <X className="h-5 w-5 text-sidebar-foreground" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map(item => (
            <button
              key={item.path}
              onClick={() => { navigate(item.path); setSidebarOpen(false); }}
              className={`sidebar-link w-full ${isActive(item.path) ? 'sidebar-link-active' : 'sidebar-link-inactive'}`}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="border-t border-sidebar-border p-3 space-y-3">
          <div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-sidebar-foreground" />
              <span className="text-sm font-medium text-sidebar-foreground">Quem somos</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              A CryptoDash é uma plataforma de gestão de criptoativos com foco em segurança e transparência.
            </p>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-sidebar-foreground" />
              <span className="text-sm font-medium text-sidebar-foreground">SAC</span>
            </div>
            <p className="mt-1 text-sm text-foreground">
              <span className="text-muted-foreground">0800</span> <span className="font-medium">777 2026</span>
            </p>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-sidebar-foreground" />
              <span className="text-sm font-medium text-sidebar-foreground">Relatar um problema</span>
            </div>
            <AlertDialog>
              <AlertDialogTrigger className="mt-1 text-xs text-primary underline">
                Abrir formulário
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Relatar um problema</AlertDialogTitle>
                  <AlertDialogDescription>
                    Envie detalhes para{' '}
                    <a href="mailto:suporte@cryptodash.com" className="text-primary underline">
                      suporte@cryptodash.com
                    </a>{' '}
                    ou ligue <span className="font-medium text-foreground">0800 777 2026</span>.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Fechar</AlertDialogCancel>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
        <div className="border-t border-sidebar-border p-3">
          <button
            onClick={() => navigate('/')}
            className="sidebar-link sidebar-link-inactive w-full"
          >
            <LogOut className="h-5 w-5" />
            Sair
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center gap-4 border-b bg-card px-4 lg:px-6">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(true)}>
            <Menu className="h-5 w-5" />
          </Button>
          <h2 className="text-lg font-semibold text-foreground">
            {navItems.find(i => isActive(i.path))?.label ?? 'Dashboard'}
          </h2>
        </header>
        <main className="flex-1 overflow-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
