import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { useLocation, useRoute } from "wouter";
import { ArrowLeft, Star, CheckCircle } from "lucide-react";

interface CategoryRating {
  name: string;
  label: string;
  value: number;
}

export default function RateDriver() {
  const { isAuthenticated } = useAuth();
  const [, params] = useRoute("/passenger/rate/:rideCode");
  const [, setLocation] = useLocation();
  
  const rideCode = params?.rideCode || "";
  
  const [overallRating, setOverallRating] = useState(0);
  const [categories, setCategories] = useState<CategoryRating[]>([
    { name: "punctuality", label: "Pontualidade", value: 0 },
    { name: "driving", label: "Direção", value: 0 },
    { name: "vehicle", label: "Veículo", value: 0 },
    { name: "politeness", label: "Educação", value: 0 },
    { name: "payment", label: "Pagamento", value: 0 },
  ]);
  const [justification, setJustification] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Get ride details
  const { data: ride, isLoading } = trpc.ride.getRide.useQuery(
    { rideCode },
    { enabled: isAuthenticated && !!rideCode }
  );

  // Check if already rated
  const { data: existingRatings } = trpc.rating.getRideRatings.useQuery(
    { rideCode },
    { enabled: isAuthenticated && !!rideCode }
  );

  const createRating = trpc.rating.submitRating.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      toast.success("Avaliação enviada com sucesso!");
      setTimeout(() => {
        setLocation('/passenger');
      }, 3000);
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });

  const handleCategoryRating = (categoryName: string, stars: number) => {
    setCategories(prev =>
      prev.map(cat =>
        cat.name === categoryName ? { ...cat, value: stars } : cat
      )
    );
  };

  const handleSubmit = () => {
    if (overallRating === 0) {
      toast.error("Por favor, selecione uma avaliação geral");
      return;
    }

    // Validate justification requirements
    if (overallRating === 3 && !justification.trim()) {
      toast.error("Justificativa obrigatória para avaliações de 3 estrelas");
      return;
    }

    if (overallRating <= 2 && !justification.trim()) {
      toast.error("Justificativa obrigatória para avaliações abaixo de 3 estrelas");
      return;
    }

    // Check if all categories are rated
    const unratedCategories = categories.filter(cat => cat.value === 0);
    if (unratedCategories.length > 0) {
      toast.error("Por favor, avalie todas as categorias");
      return;
    }

    if (!ride) {
      toast.error("Corrida não encontrada");
      return;
    }

    createRating.mutate({
      rideCode,
      stars: overallRating,
      justification: justification.trim() || undefined,
      punctualityRating: categories.find(c => c.name === "punctuality")?.value,
      drivingRating: categories.find(c => c.name === "driving")?.value,
      vehicleRating: categories.find(c => c.name === "vehicle")?.value,
      politenessRating: categories.find(c => c.name === "politeness")?.value,
      paymentRating: categories.find(c => c.name === "payment")?.value,
    });
  };

  const StarRating = ({ value, onChange, size = "md" }: { value: number; onChange: (stars: number) => void; size?: "sm" | "md" | "lg" }) => {
    const sizeClasses = {
      sm: "h-5 w-5",
      md: "h-8 w-8",
      lg: "h-12 w-12",
    };

    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className="transition-transform hover:scale-110"
          >
            <Star
              className={`${sizeClasses[size]} ${
                star <= value
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-gray-300"
              }`}
            />
          </button>
        ))}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando informações da corrida...</p>
        </div>
      </div>
    );
  }

  if (!ride || ride.status !== 'completed') {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card">
          <div className="container flex h-16 items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => setLocation('/passenger')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
            <h1 className="text-2xl font-bold text-blue-600">Caryo</h1>
          </div>
        </header>
        <div className="container py-8">
          <Alert>
            <AlertDescription>
              Esta corrida não está disponível para avaliação.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  // Check if passenger already rated
  const passengerRating = existingRatings?.find((r: any) => r.raterType === 'passenger');
  if (passengerRating) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card">
          <div className="container flex h-16 items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => setLocation('/passenger')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
            <h1 className="text-2xl font-bold text-blue-600">Caryo</h1>
          </div>
        </header>
        <div className="container py-8">
          <Card>
            <CardContent className="py-12 text-center">
              <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Avaliação já enviada</h3>
              <p className="text-muted-foreground">
                Você já avaliou esta corrida.
              </p>
              <Button className="mt-6" onClick={() => setLocation('/passenger')}>
                Voltar ao Dashboard
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card">
          <div className="container flex h-16 items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => setLocation('/passenger')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
            <h1 className="text-2xl font-bold text-blue-600">Caryo</h1>
          </div>
        </header>
        <div className="container py-8">
          <Card>
            <CardContent className="py-12 text-center">
              <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Avaliação Enviada!</h3>
              <p className="text-muted-foreground mb-4">
                Obrigado por avaliar sua experiência.
              </p>
              {overallRating <= 2 && (
                <Alert className="max-w-md mx-auto">
                  <AlertDescription>
                    Um ticket de suporte foi criado automaticamente para análise da equipe.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container flex h-16 items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => setLocation('/passenger')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
          <h1 className="text-2xl font-bold text-blue-600">Caryo</h1>
        </div>
      </header>

      <div className="container py-8 max-w-3xl">
        <div className="mb-6">
          <h2 className="text-3xl font-bold mb-2">Avaliar Motorista</h2>
          <p className="text-muted-foreground">Código da corrida: {ride.rideCode}</p>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Avaliação Geral</CardTitle>
            <CardDescription>
              Como foi sua experiência com este motorista?
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center py-8">
            <StarRating value={overallRating} onChange={setOverallRating} size="lg" />
            <p className="mt-4 text-sm text-muted-foreground">
              {overallRating === 0 && "Selecione uma avaliação"}
              {overallRating === 1 && "Muito ruim"}
              {overallRating === 2 && "Ruim"}
              {overallRating === 3 && "Regular"}
              {overallRating === 4 && "Bom"}
              {overallRating === 5 && "Excelente"}
            </p>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Avaliação por Categoria</CardTitle>
            <CardDescription>
              Avalie aspectos específicos da corrida
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {categories.map((category) => (
              <div key={category.name} className="space-y-2">
                <Label className="text-base">{category.label}</Label>
                <div className="flex items-center gap-4">
                  <StarRating
                    value={category.value}
                    onChange={(stars) => handleCategoryRating(category.name, stars)}
                    size="sm"
                  />
                  <span className="text-sm text-muted-foreground">
                    {category.value === 0 ? "Não avaliado" : `${category.value} estrelas`}
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Justificativa</CardTitle>
            <CardDescription>
              {overallRating === 3 && "Obrigatório para avaliações de 3 estrelas"}
              {overallRating <= 2 && overallRating > 0 && "Obrigatório para avaliações abaixo de 3 estrelas"}
              {(overallRating >= 4 || overallRating === 0) && "Opcional - Conte-nos mais sobre sua experiência"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="Descreva sua experiência com o motorista..."
              value={justification}
              onChange={(e) => setJustification(e.target.value)}
              rows={5}
              className="resize-none"
            />
            {overallRating <= 2 && overallRating > 0 && (
              <Alert className="mt-4">
                <AlertDescription>
                  Um ticket de suporte será criado automaticamente para análise da equipe.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => setLocation('/passenger')}
          >
            Cancelar
          </Button>
          <Button
            className="flex-1"
            onClick={handleSubmit}
            disabled={createRating.isPending}
          >
            {createRating.isPending ? "Enviando..." : "Enviar Avaliação"}
          </Button>
        </div>
      </div>
    </div>
  );
}
