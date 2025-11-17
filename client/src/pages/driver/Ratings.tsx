import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { ArrowLeft, Star } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function DriverRatings() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  const { data: profile } = trpc.driver.getProfile.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: ratingsData, isLoading } = trpc.rating.getDriverStats.useQuery(
    { driverId: user?.id || 0 },
    { enabled: isAuthenticated && !!user?.id }
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando avaliações...</p>
        </div>
      </div>
    );
  }

  const stats = ratingsData?.stats;
  const ratings = ratingsData?.ratings || [];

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

      <div className="container py-8 max-w-5xl">
        <div className="mb-6">
          <h2 className="text-3xl font-bold mb-2">Minhas Avaliações</h2>
          <p className="text-muted-foreground">Veja como os passageiros avaliaram você</p>
        </div>

        {stats ? (
          <>
            {/* Overall Stats */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Estatísticas Gerais</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <Star className="h-8 w-8 fill-yellow-400 text-yellow-400" />
                      <span className="text-4xl font-bold">{stats.averageStars.toFixed(1)}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {stats.totalRatings} {stats.totalRatings === 1 ? 'avaliação' : 'avaliações'}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">Pontualidade</span>
                        <span className="text-sm text-muted-foreground">{stats.avgPunctuality.toFixed(1)}</span>
                      </div>
                      <Progress value={stats.avgPunctuality * 20} className="h-2" />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">Direção</span>
                        <span className="text-sm text-muted-foreground">{stats.avgDriving.toFixed(1)}</span>
                      </div>
                      <Progress value={stats.avgDriving * 20} className="h-2" />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">Veículo</span>
                        <span className="text-sm text-muted-foreground">{stats.avgVehicle.toFixed(1)}</span>
                      </div>
                      <Progress value={stats.avgVehicle * 20} className="h-2" />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">Educação</span>
                        <span className="text-sm text-muted-foreground">{stats.avgPoliteness.toFixed(1)}</span>
                      </div>
                      <Progress value={stats.avgPoliteness * 20} className="h-2" />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">Pagamento</span>
                        <span className="text-sm text-muted-foreground">{stats.avgPayment.toFixed(1)}</span>
                      </div>
                      <Progress value={stats.avgPayment * 20} className="h-2" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Individual Ratings */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold">Histórico de Avaliações</h3>
              
              {ratings.length > 0 ? (
                ratings.map((rating: any) => (
                  <Card key={rating.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg">
                            Corrida #{rating.rideId}
                          </CardTitle>
                          <CardDescription>
                            {format(new Date(rating.createdAt), "dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })}
                          </CardDescription>
                        </div>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`h-5 w-5 ${
                                star <= rating.stars
                                  ? "fill-yellow-400 text-yellow-400"
                                  : "text-gray-300"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Category Ratings */}
                      {(rating.punctualityRating || rating.drivingRating || rating.vehicleRating || rating.politenessRating || rating.paymentRating) && (
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                          {rating.punctualityRating && (
                            <div className="text-center">
                              <p className="text-xs text-muted-foreground mb-1">Pontualidade</p>
                              <Badge variant="outline">{rating.punctualityRating} ⭐</Badge>
                            </div>
                          )}
                          {rating.drivingRating && (
                            <div className="text-center">
                              <p className="text-xs text-muted-foreground mb-1">Direção</p>
                              <Badge variant="outline">{rating.drivingRating} ⭐</Badge>
                            </div>
                          )}
                          {rating.vehicleRating && (
                            <div className="text-center">
                              <p className="text-xs text-muted-foreground mb-1">Veículo</p>
                              <Badge variant="outline">{rating.vehicleRating} ⭐</Badge>
                            </div>
                          )}
                          {rating.politenessRating && (
                            <div className="text-center">
                              <p className="text-xs text-muted-foreground mb-1">Educação</p>
                              <Badge variant="outline">{rating.politenessRating} ⭐</Badge>
                            </div>
                          )}
                          {rating.paymentRating && (
                            <div className="text-center">
                              <p className="text-xs text-muted-foreground mb-1">Pagamento</p>
                              <Badge variant="outline">{rating.paymentRating} ⭐</Badge>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Justification (only show if 4-5 stars or user is admin) */}
                      {rating.justification && rating.stars >= 4 && (
                        <div className="pt-3 border-t">
                          <p className="text-sm text-muted-foreground italic">
                            "{rating.justification}"
                          </p>
                        </div>
                      )}

                      {/* Low rating indicator (but hide justification for non-admin) */}
                      {rating.stars <= 2 && (
                        <div className="pt-3 border-t">
                          <Badge variant="destructive" className="text-xs">
                            Avaliação baixa - Ticket de suporte gerado
                          </Badge>
                          <p className="text-xs text-muted-foreground mt-2">
                            A justificativa está disponível apenas para o painel administrativo.
                          </p>
                        </div>
                      )}

                      {rating.stars === 3 && rating.justification && (
                        <div className="pt-3 border-t">
                          <p className="text-sm text-muted-foreground italic">
                            "{rating.justification}"
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Star className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">Você ainda não recebeu avaliações</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <Star className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Você ainda não recebeu avaliações</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
