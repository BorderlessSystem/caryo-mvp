import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { RIDE_STATUS } from "@/const";
import { useLocation } from "wouter";
import { ArrowLeft, MapPin, Calendar, DollarSign, User } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function DriverHistory() {
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  
  const { data: rides, isLoading } = trpc.driver.getRideHistory.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500';
      case 'accepted': return 'bg-blue-500';
      case 'in_progress': return 'bg-purple-500';
      case 'completed': return 'bg-green-500';
      case 'cancelled': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container flex h-16 items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => setLocation('/driver')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
          <h1 className="text-2xl font-bold text-green-600">Caryo</h1>
        </div>
      </header>

      <div className="container py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">{t('nav.history')}</h2>
          <p className="text-muted-foreground">Veja todas as corridas que você realizou</p>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">{t('common.loading')}</p>
          </div>
        ) : rides && rides.length > 0 ? (
          <div className="grid gap-4">
            {rides.map((ride) => (
              <Card key={ride.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">
                        Corrida #{ride.rideCode}
                      </CardTitle>
                      <CardDescription className="flex items-center gap-2 mt-1">
                        <Calendar className="h-4 w-4" />
                        {ride.createdAt && format(new Date(ride.createdAt), "dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })}
                      </CardDescription>
                    </div>
                    <Badge className={getStatusColor(ride.status)}>
                      {RIDE_STATUS[ride.status as keyof typeof RIDE_STATUS]}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-start gap-2">
                      <MapPin className="h-5 w-5 text-green-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium">Origem</p>
                        <p className="text-sm text-muted-foreground">{ride.originAddress}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="h-5 w-5 text-red-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium">Destino</p>
                        <p className="text-sm text-muted-foreground">{ride.destinationAddress}</p>
                      </div>
                    </div>

                  </div>

                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-5 w-5 text-green-600" />
                      <span className="text-lg font-bold text-green-600">
                        R$ {(ride.priceAmount / 100).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      {ride.status === 'completed' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setLocation(`/driver/rate/${ride.rideCode}`)}
                        >
                          Avaliar Passageiro
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setLocation(`/driver/ride/${ride.rideCode}`)}
                      >
                        Detalhes
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground mb-4">Você ainda não realizou nenhuma corrida</p>
              <Button onClick={() => setLocation('/driver/rides')}>
                Ver Corridas Disponíveis
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
