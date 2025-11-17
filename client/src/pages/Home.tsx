import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useLanguage } from "@/contexts/LanguageContext";
import { Car, Users, Shield, DollarSign, Star, HeadphonesIcon } from "lucide-react";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { trpc } from "@/lib/trpc";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  
  const { data: passengerProfile } = trpc.passenger.getProfile.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === 'passenger',
  });
  
  const { data: driverProfile } = trpc.driver.getProfile.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === 'driver',
  });

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'admin') {
        setLocation('/admin');
      } else if (user.role === 'driver' || driverProfile) {
        setLocation('/driver');
      } else if (user.role === 'passenger' || passengerProfile) {
        setLocation('/passenger');
      }
    }
  }, [isAuthenticated, user, passengerProfile, driverProfile, setLocation]);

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

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={APP_LOGO} alt={APP_TITLE} className="h-10 w-10 rounded-lg" />
            <h1 className="text-2xl font-bold text-primary">Caryo</h1>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSelector />
            {!isAuthenticated && (
              <Button asChild>
                <a href={getLoginUrl()}>{t('common.login')}</a>
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container py-20 md:py-32">
        <div className="text-center max-w-3xl mx-auto">
          <h2 className="text-4xl md:text-6xl font-bold mb-6">
            Caronas Pagas com <span className="text-primary">Transparência Total</span>
          </h2>
          <p className="text-xl text-muted-foreground mb-8">
            Motoristas ficam com 100% do valor das corridas. Apenas R$ 200/mês de assinatura.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild className="text-lg">
              <a href={getLoginUrl()}>Começar como Passageiro</a>
            </Button>
            <Button size="lg" variant="outline" asChild className="text-lg">
              <a href={getLoginUrl()}>Cadastrar como Motorista</a>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container py-20">
        <h3 className="text-3xl font-bold text-center mb-12">Por que escolher o Caryo?</h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <DollarSign className="h-10 w-10 text-primary mb-2" />
              <CardTitle>100% para o Motorista</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Motoristas ficam com todo o valor da corrida. Pagamento direto entre passageiro e motorista.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Car className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Assinatura Fixa</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Apenas R$ 200/mês para motoristas. Sem comissões por corrida, sem surpresas.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Shield className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Segurança e Rastreabilidade</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Código único para cada corrida, sistema de avaliações e suporte dedicado.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Star className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Sistema de Avaliações</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Avaliações mútuas garantem qualidade e confiança para todos os usuários.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <HeadphonesIcon className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Suporte Dedicado</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Sistema completo de resolução de conflitos e suporte para disputas.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Users className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Comunidade</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Plataforma construída para beneficiar motoristas e passageiros igualmente.
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="container py-20">
        <div className="max-w-4xl mx-auto">
          <h3 className="text-3xl font-bold text-center mb-12">Preços Transparentes</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-2 border-primary">
              <CardHeader>
                <CardTitle className="text-2xl">Para Passageiros</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-4xl font-bold">R$ 15,00</div>
                <p className="text-muted-foreground">Corrida mínima até 3km</p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <span className="text-primary">✓</span>
                    <span>+ R$ 0,80 a cada 100 metros adicionais</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary">✓</span>
                    <span>Pagamento direto ao motorista</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary">✓</span>
                    <span>Sem taxas escondidas</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-2 border-green-500">
              <CardHeader>
                <CardTitle className="text-2xl">Para Motoristas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-4xl font-bold">R$ 200,00</div>
                <p className="text-muted-foreground">Assinatura mensal</p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <span className="text-green-500">✓</span>
                    <span>Fique com 100% do valor das corridas</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-500">✓</span>
                    <span>Sem comissões por corrida</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-500">✓</span>
                    <span>Corridas ilimitadas</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 py-8">
        <div className="container text-center text-muted-foreground">
          <p>&copy; 2025 Caryo. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
