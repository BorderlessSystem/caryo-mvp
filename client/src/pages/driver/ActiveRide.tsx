import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapView } from "@/components/Map";
import { trpc } from "@/lib/trpc";
import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import { useLocation, useRoute } from "wouter";
import { ArrowLeft, MapPin, DollarSign, Phone, Navigation, Play, CheckCircle } from "lucide-react";

export default function ActiveRide() {
  const { isAuthenticated } = useAuth();
  const [, params] = useRoute("/driver/active/:rideCode");
  const [, setLocation] = useLocation();
  const mapRef = useRef<google.maps.Map | null>(null);
  const directionsRendererRef = useRef<google.maps.DirectionsRenderer | null>(null);
  const driverMarkerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);
  const [currentPosition, setCurrentPosition] = useState<{ lat: number; lng: number } | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const rideCode = params?.rideCode || "";

  // Get ride details
  const { data: ride, isLoading, refetch } = trpc.ride.getRide.useQuery(
    { rideCode },
    { enabled: isAuthenticated && !!rideCode, refetchInterval: 5000 }
  );

  // Mutations
  const updateLocation = trpc.ride.updateLocation.useMutation();
  const startRide = trpc.ride.startRide.useMutation({
    onSuccess: () => {
      toast.success("Corrida iniciada!");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const completeRide = trpc.ride.completeRide.useMutation({
    onSuccess: () => {
      toast.success("Corrida concluída!");
      // Stop watching position
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      setTimeout(() => {
        setLocation('/driver');
      }, 2000);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleMapReady = (map: google.maps.Map) => {
    mapRef.current = map;
    
    // Initialize directions renderer
    directionsRendererRef.current = new window.google.maps.DirectionsRenderer({
      map: map,
      suppressMarkers: true,
    });
  };

  // Watch driver position and update backend
  useEffect(() => {
    if (!ride || (ride.status !== 'accepted' && ride.status !== 'in_progress')) {
      return;
    }

    if (navigator.geolocation) {
      watchIdRef.current = navigator.geolocation.watchPosition(
        (position) => {
          const newPos = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setCurrentPosition(newPos);

          // Update backend every position change
          updateLocation.mutate({
            rideCode,
            latitude: newPos.lat.toString(),
            longitude: newPos.lng.toString(),
          });
        },
        (error) => {
          console.error("Error watching position:", error);
          toast.error("Erro ao obter localização");
        },
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 5000,
        }
      );
    }

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [ride?.status, rideCode]);

  // Update driver marker and route
  useEffect(() => {
    if (!mapRef.current || !currentPosition || !ride || !window.google) return;

    // Update or create driver marker
    if (driverMarkerRef.current) {
      driverMarkerRef.current.position = currentPosition;
    } else {
      driverMarkerRef.current = new window.google.maps.marker.AdvancedMarkerElement({
        map: mapRef.current,
        position: currentPosition,
        title: "Você",
      });
    }

    // Calculate route based on ride status
    const directionsService = new window.google.maps.DirectionsService();
    
    let destination: { lat: number; lng: number };

    if (ride.status === 'accepted') {
      // Driver is going to pick up passenger
      destination = {
        lat: parseFloat(ride.originLatitude),
        lng: parseFloat(ride.originLongitude),
      };
    } else if (ride.status === 'in_progress') {
      // Driver is taking passenger to destination
      destination = {
        lat: parseFloat(ride.destinationLatitude),
        lng: parseFloat(ride.destinationLongitude),
      };
    } else {
      return;
    }

    directionsService.route(
      {
        origin: currentPosition,
        destination,
        travelMode: window.google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === "OK" && result) {
          directionsRendererRef.current?.setDirections(result);
        }
      }
    );

    // Center map on driver
    mapRef.current.setCenter(currentPosition);
  }, [currentPosition, ride]);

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

  if (!ride) {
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
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">Corrida não encontrada</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const getStatusBadge = () => {
    switch (ride.status) {
      case 'accepted':
        return <Badge className="bg-blue-600">Indo Buscar Passageiro</Badge>;
      case 'in_progress':
        return <Badge className="bg-green-600">Em Andamento</Badge>;
      case 'completed':
        return <Badge className="bg-gray-600">Concluída</Badge>;
      default:
        return <Badge>{ride.status}</Badge>;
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
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-3xl font-bold">Corrida Ativa</h2>
            {getStatusBadge()}
          </div>
          <p className="text-sm text-muted-foreground">Código: {ride.rideCode}</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Panel - Ride Info */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Detalhes da Corrida</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex items-start gap-2 mb-3">
                    <MapPin className="h-5 w-5 text-green-600 mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-sm">
                        {ride.status === 'accepted' ? 'Buscar em' : 'Origem'}
                      </p>
                      <p className="text-sm text-muted-foreground">{ride.originAddress}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="h-5 w-5 text-red-600 mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-sm">Destino</p>
                      <p className="text-sm text-muted-foreground">{ride.destinationAddress}</p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Distância Total</span>
                    <span className="font-medium">{ride.distanceKm} km</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Valor</span>
                    <span className="text-lg font-bold text-green-600">
                      R$ {(ride.priceAmount / 100).toFixed(2)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Ações</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {ride.status === 'accepted' && (
                  <Button
                    className="w-full"
                    size="lg"
                    onClick={() => startRide.mutate({ rideCode })}
                    disabled={startRide.isPending}
                  >
                    <Play className="h-5 w-5 mr-2" />
                    {startRide.isPending ? "Iniciando..." : "Iniciar Corrida"}
                  </Button>
                )}

                {ride.status === 'in_progress' && (
                  <Button
                    className="w-full"
                    size="lg"
                    onClick={() => completeRide.mutate({ rideCode })}
                    disabled={completeRide.isPending}
                  >
                    <CheckCircle className="h-5 w-5 mr-2" />
                    {completeRide.isPending ? "Finalizando..." : "Concluir Corrida"}
                  </Button>
                )}

                {ride.status === 'completed' && (
                  <div className="text-center py-4">
                    <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-2" />
                    <p className="font-medium">Corrida Concluída!</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Aguarde a avaliação do passageiro
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {currentPosition && (
              <Card>
                <CardHeader>
                  <CardTitle>Sua Localização</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-muted-foreground">
                    <p>Lat: {currentPosition.lat.toFixed(6)}</p>
                    <p>Lng: {currentPosition.lng.toFixed(6)}</p>
                    <p className="mt-2 text-xs text-green-600">
                      ✓ Localização sendo atualizada automaticamente
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Panel - Map */}
          <div className="lg:col-span-2">
            <Card className="h-full">
              <CardContent className="p-0">
                <MapView
                  className="w-full h-[calc(100vh-12rem)] rounded-lg"
                  initialCenter={{
                    lat: parseFloat(ride.originLatitude),
                    lng: parseFloat(ride.originLongitude),
                  }}
                  initialZoom={14}
                  onMapReady={handleMapReady}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
