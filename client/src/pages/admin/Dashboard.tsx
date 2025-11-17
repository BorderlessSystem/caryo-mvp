import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";
import { Route, Switch, useLocation } from "wouter";
import { Ticket, Users, BarChart3, Shield, LogOut } from "lucide-react";
import Tickets from "./Tickets";

function AdminHome() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  
  const { data: stats } = trpc.admin.getStatistics.useQuery();

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold mb-2">Painel Administrativo</h2>
        <p className="text-muted-foreground">Gerencie tickets, usuários e visualize relatórios</p>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Assinaturas Ativas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.activeSubscriptions}</div>
              <p className="text-sm text-muted-foreground mt-2">
                Receita mensal: R$ {stats.monthlyRevenue.toFixed(2)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total de Corridas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalRides}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Tickets Abertos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.openTickets}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Usuários Banidos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.bannedUsers}</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Action Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setLocation('/admin/tickets')}>
          <CardHeader>
            <Ticket className="h-10 w-10 text-gray-600 mb-2" />
            <CardTitle>Tickets de Suporte</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Gerencie tickets e disputas
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setLocation('/admin/users')}>
          <CardHeader>
            <Users className="h-10 w-10 text-gray-600 mb-2" />
            <CardTitle>Usuários</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Visualize usuários e banimentos
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setLocation('/admin/reports')}>
          <CardHeader>
            <BarChart3 className="h-10 w-10 text-gray-600 mb-2" />
            <CardTitle>Relatórios</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Visualize estatísticas e métricas
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <CardHeader>
            <Shield className="h-10 w-10 text-gray-600 mb-2" />
            <CardTitle>Segurança</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Configurações de segurança
            </CardDescription>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const { t } = useLanguage();
  const [, setLocation] = useLocation();

  const handleLogout = () => {
    logout();
    setLocation('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Acesso Negado</CardTitle>
            <CardDescription>Você não tem permissão para acessar esta página</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <a href={getLoginUrl()}>{t('common.login')}</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-600 cursor-pointer" onClick={() => setLocation('/admin')}>
              Caryo
            </h1>
            <span className="text-sm text-muted-foreground">{t('user.admin')}</span>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSelector />
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              {t('common.logout')}
            </Button>
          </div>
        </div>
      </header>

      <Switch>
        <Route path="/admin" component={AdminHome} />
        <Route path="/admin/tickets" component={Tickets} />
        <Route path="/admin/users">
          <div className="container py-8">
            <Card>
              <CardContent className="py-12 text-center">
                <Users className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Gerenciamento de Usuários</h3>
                <p className="text-muted-foreground mb-4">
                  Esta funcionalidade será implementada em breve
                </p>
                <Button onClick={() => setLocation('/admin')}>Voltar</Button>
              </CardContent>
            </Card>
          </div>
        </Route>
        <Route path="/admin/reports">
          <div className="container py-8">
            <Card>
              <CardContent className="py-12 text-center">
                <BarChart3 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Relatórios e Estatísticas</h3>
                <p className="text-muted-foreground mb-4">
                  Esta funcionalidade será implementada em breve
                </p>
                <Button onClick={() => setLocation('/admin')}>Voltar</Button>
              </CardContent>
            </Card>
          </div>
        </Route>
      </Switch>
    </div>
  );
}
