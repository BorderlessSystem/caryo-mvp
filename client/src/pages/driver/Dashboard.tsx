import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { getLoginUrl, SUBSCRIPTION_STATUS } from "@/const";
import { Route, Switch, useLocation } from "wouter";
import { Car, History, User, CreditCard, HeadphonesIcon, LogOut, Power } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import Profile from "./Profile";
import HistoryPage from "./History";
import Subscription from "./Subscription";
import Support from "./Support";
import AvailableRides from './AvailableRides';
import ActiveRide from './ActiveRide';
import RatePassenger from './RatePassenger';
import Ratings from './Ratings';

function DriverHome() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const [isAvailable, setIsAvailable] = useState(false);
  
  const { data: profile, refetch } = trpc.driver.getProfile.useQuery();

  const toggleAvailability = trpc.driver.toggleAvailability.useMutation({
    onSuccess: () => {
      setIsAvailable(!isAvailable);
      toast.success(isAvailable ? 'Você está indisponível' : 'Você está disponível para corridas');
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleToggleAvailability = () => {
    toggleAvailability.mutate({ isAvailable: !isAvailable });
  };

  const subscriptionStatusColor = profile?.subscriptionStatus === 'active' ? 'bg-green-500' : 
                                   profile?.subscriptionStatus === 'expired' ? 'bg-red-500' : 'bg-gray-500';

  return (
    <div className="container py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold mb-2">{t('common.welcome')}, {user?.name}</h2>
          <p className="text-muted-foreground">Gerencie suas corridas e disponibilidade</p>
        </div>
        {profile && (
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Status da Assinatura</p>
              <Badge className={subscriptionStatusColor}>
                {profile.subscriptionStatus && SUBSCRIPTION_STATUS[profile.subscriptionStatus]}
              </Badge>
            </div>
            {profile.subscriptionStatus === 'active' && (
              <Button
                size="lg"
                variant={isAvailable ? "default" : "outline"}
                onClick={handleToggleAvailability}
                disabled={toggleAvailability.isPending}
              >
                <Power className="h-5 w-5 mr-2" />
                {isAvailable ? 'Disponível' : 'Indisponível'}
              </Button>
            )}
          </div>
        )}
      </div>

      {!profile && (
        <Card className="mb-8 border-yellow-500 bg-yellow-50 dark:bg-yellow-950">
          <CardHeader>
            <CardTitle>Complete seu Cadastro</CardTitle>
            <CardDescription>
              Você precisa completar seu cadastro e ativar sua assinatura para aceitar corridas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation('/driver/profile')}>
              Completar Cadastro
            </Button>
          </CardContent>
        </Card>
      )}

      {profile && profile.subscriptionStatus !== 'active' && (
        <Card className="mb-8 border-red-500 bg-red-50 dark:bg-red-950">
          <CardHeader>
            <CardTitle>Assinatura Inativa</CardTitle>
            <CardDescription>
              Você precisa ativar sua assinatura mensal de R$ 200,00 para aceitar corridas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation('/driver/subscription')}>
              Ativar Assinatura
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-6">
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setLocation('/driver/rides')}>
          <CardHeader>
            <Car className="h-10 w-10 text-green-600 mb-2" />
            <CardTitle>{t('nav.rides')}</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Veja corridas disponíveis
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setLocation('/driver/history')}>
          <CardHeader>
            <History className="h-10 w-10 text-green-600 mb-2" />
            <CardTitle>{t('nav.history')}</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Histórico de corridas
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setLocation('/driver/profile')}>
          <CardHeader>
            <User className="h-10 w-10 text-green-600 mb-2" />
            <CardTitle>{t('nav.profile')}</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Gerencie suas informações
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setLocation('/driver/subscription')}>
          <CardHeader>
            <CreditCard className="h-10 w-10 text-green-600 mb-2" />
            <CardTitle>Assinatura</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Gerencie sua assinatura
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setLocation('/driver/support')}>
          <CardHeader>
            <HeadphonesIcon className="h-10 w-10 text-green-600 mb-2" />
            <CardTitle>{t('nav.support')}</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Abra um ticket de suporte
            </CardDescription>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function DriverDashboard() {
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

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Acesso Restrito</CardTitle>
            <CardDescription>Você precisa estar logado para acessar esta página</CardDescription>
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
            <h1 className="text-2xl font-bold text-green-600 cursor-pointer" onClick={() => setLocation('/driver')}>
              Caryo
            </h1>
            <span className="text-sm text-muted-foreground">{t('user.driver')}</span>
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
        <Route path="/driver" component={DriverHome} />
        <Route path="/driver/profile" component={Profile} />
        <Route path="/driver/history" component={HistoryPage} />
        <Route path="/driver/subscription" component={Subscription} />
        <Route path="/driver/support" component={Support} />
        <Route path="/driver/available" component={AvailableRides} />
        <Route path="/driver/active/:rideCode" component={ActiveRide} />
        <Route path="/driver/rate/:rideCode" component={RatePassenger} />
        <Route path="/driver/ratings" component={Ratings} />
      </Switch>
    </div>
  );
}
