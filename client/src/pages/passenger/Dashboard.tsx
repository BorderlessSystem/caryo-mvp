import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";
import { Route, Switch, useLocation } from "wouter";
import { MapPin, History, User, HeadphonesIcon, LogOut } from "lucide-react";
import Profile from "./Profile";
import HistoryPage from "./History";
import Support from "./Support";
import RequestRide from './RequestRide';
import TrackRide from './TrackRide';
import RateDriver from './RateDriver';
import Ratings from './Ratings';

function PassengerHome() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  
  const { data: profile } = trpc.passenger.getProfile.useQuery();

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold mb-2">{t('common.welcome')}, {user?.name}</h2>
        <p className="text-muted-foreground">Solicite uma corrida ou veja seu histórico</p>
      </div>

      {!profile && (
        <Card className="mb-8 border-yellow-500 bg-yellow-50 dark:bg-yellow-950">
          <CardHeader>
            <CardTitle>Complete seu Cadastro</CardTitle>
            <CardDescription>
              Você precisa completar seu cadastro para solicitar corridas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation('/passenger/profile')}>
              Completar Cadastro
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setLocation('/passenger/request')}>
          <CardHeader>
            <MapPin className="h-10 w-10 text-primary mb-2" />
            <CardTitle>{t('ride.request')}</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Solicite uma nova corrida
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setLocation('/passenger/history')}>
          <CardHeader>
            <History className="h-10 w-10 text-primary mb-2" />
            <CardTitle>{t('nav.history')}</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Veja suas corridas anteriores
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setLocation('/passenger/profile')}>
          <CardHeader>
            <User className="h-10 w-10 text-primary mb-2" />
            <CardTitle>{t('nav.profile')}</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Gerencie suas informações
            </CardDescription>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setLocation('/passenger/support')}>
          <CardHeader>
            <HeadphonesIcon className="h-10 w-10 text-primary mb-2" />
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

export default function PassengerDashboard() {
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
            <h1 className="text-2xl font-bold text-primary cursor-pointer" onClick={() => setLocation('/passenger')}>
              Caryo
            </h1>
            <span className="text-sm text-muted-foreground">{t('user.passenger')}</span>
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
        <Route path="/passenger" component={PassengerHome} />
        <Route path="/passenger/profile" component={Profile} />
        <Route path="/passenger/history" component={HistoryPage} />
        <Route path="/passenger/support" component={Support} />
        <Route path="/passenger/request" component={RequestRide} />
        <Route path="/passenger/track/:rideCode" component={TrackRide} />
        <Route path="/passenger/rate/:rideCode" component={RateDriver} />
        <Route path="/passenger/ratings" component={Ratings} />
        <Route path="/passenger/rides">
          <div className="container py-8">
            <Card>
              <CardContent className="py-12 text-center">
                <MapPin className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Solicitar Corrida</h3>
                <p className="text-muted-foreground mb-4">
                  Esta funcionalidade será implementada com integração de mapas
                </p>
                <Button onClick={() => setLocation('/passenger')}>Voltar</Button>
              </CardContent>
            </Card>
          </div>
        </Route>
      </Switch>
    </div>
  );
}
