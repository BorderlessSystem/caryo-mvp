import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapView } from "@/components/Map";
import { trpc } from "@/lib/trpc";
import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import { useLocation, useRoute } from "wouter";
import { ArrowLeft, MapPin, Clock, Car, Phone, Navigation } from "lucide-react";

export default function TrackRide() {
  const { isAuthenticated } = useAuth();
  const [, params] = useRoute("/passenger/track/:rideCode");
  const [, setLocation] = useLocation();
  const mapRef = useRef<google.maps.Map | null>(null);
  const driverMarkerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);
  const directionsRendererRef = useRef<google.maps.DirectionsRenderer | null>(null);
  
  const [eta, setEta] = useState<number | null>(null);
  const [distance, setDistance] = useState<number | null>(null);

  const rideCode = params?.rideCode || "";

  // Get ride details
  const { data: ride, isLoading } = trpc.ride.getRide.useQuery(
    { rideCode },
    { enabled: isAuthenticated && !!rideCode, refetchInterval: 5000 }
  );

  // Get driver location (updates every 5 seconds)
  const { data: locationData } = trpc.ride.getLocation.useQuery(
    { rideCode },
    { 
      enabled: isAuthenticated && !!rideCode && (ride?.status === 'accepted' || ride?.status === 'in_progress'),
      refetchInterval: 5000 
    }
  );

  const handleMapReady = (map: google.maps.Map) => {
    mapRef.current = map;
    
    // Initialize directions renderer
    directionsRendererRef.current = new window.google.maps.DirectionsRenderer({
      map: map,
      suppressMarkers: true,
    });
  };

  // Update driver marker and calculate route
  useEffect(() => {
    if (!mapRef.current || !locationData || !window.google) return;

    const driverLat = locationData.currentDriverLatitude 
      ? parseFloat(locationData.currentDriverLatitude) 
      : null;
    const driverLng = locationData.currentDriverLongitude 
      ? parseFloat(locationData.currentDriverLongitude) 
      : null;

    if (!driverLat || !driverLng) return;

    // Update or create driver marker
    if (driverMarkerRef.current) {
      driverMarkerRef.current.position = { lat: driverLat, lng: driverLng };
    } else {
      driverMarkerRef.current = new window.google.maps.marker.AdvancedMarkerElement({
        map: mapRef.current,
        position: { lat: driverLat, lng: driverLng },
        title: "Motorista",
      });
    }

    // Calculate route based on ride status
    const directionsService = new window.google.maps.DirectionsService();
    
    let origin: { lat: number; lng: number };
    let destination: { lat: number; lng: number };

    if (locationData.status === 'accepted') {
      // Driver is on the way to pick up passenger
      origin = { lat: driverLat, lng: driverLng };
      destination = {
        lat: parseFloat(locationData.originLatitude),
        lng: parseFloat(locationData.originLongitude),
      };
    } else if (locationData.status === 'in_progress') {
      // Driver is taking passenger to destination
      origin = { lat: driverLat, lng: driverLng };
      destination = {
        lat: parseFloat(locationData.destinationLatitude),
        lng: parseFloat(locationData.destinationLongitude),
      };
    } else {
      return;
    }

    directionsService.route(
      {
        origin,
        destination,
        travelMode: window.google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === "OK" && result) {
          directionsRendererRef.current?.setDirections(result);
          
          // Extract ETA and distance
          const route = result.routes[0];
          const leg = route.legs[0];
          setEta(leg.duration?.value || null);
          setDistance(leg.distance?.value || null);
        }
      }
    );

    // Center map on driver
    mapRef.current.setCenter({ lat: driverLat, lng: driverLng });
  }, [locationData]);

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
              <p className="text-muted-foreground">Corrida não encontrada</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const getStatusBadge = () => {
    switch (ride.status) {
      case 'pending':
        return <Badge className="bg-yellow-600">Aguardando Motorista</Badge>;
      case 'accepted':
        return <Badge className="bg-blue-600">Motorista a Caminho</Badge>;
      case 'in_progress':
        return <Badge className="bg-green-600">Em Andamento</Badge>;
      case 'completed':
        return <Badge className="bg-gray-600">Concluída</Badge>;
      case 'cancelled':
        return <Badge className="bg-red-600">Cancelada</Badge>;
      default:
        return <Badge>{ride.status}</Badge>;
    }
  };

  const getStatusMessage = () => {
    switch (ride.status) {
      case 'pending':
        return "Aguardando um motorista aceitar sua corrida...";
      case 'accepted':
        return "Seu motorista está a caminho do ponto de coleta!";
      case 'in_progress':
        return "Você está em viagem para o destino!";
      case 'completed':
        return "Corrida concluída. Obrigado por usar o Caryo!";
      case 'cancelled':
        return "Esta corrida foi cancelada.";
      default:
        return "";
    }
  };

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
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-3xl font-bold">Acompanhar Corrida</h2>
            {getStatusBadge()}
          </div>
          <p className="text-muted-foreground">{getStatusMessage()}</p>
          <p className="text-sm text-muted-foreground mt-1">Código: {ride.rideCode}</p>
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
                      <p className="font-medium text-sm">Origem</p>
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
                    <span className="text-lg font-bold text-blue-600">
                      R$ {(ride.priceAmount / 100).toFixed(2)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {(ride.status === 'accepted' || ride.status === 'in_progress') && (
              <Card>
                <CardHeader>
                  <CardTitle>Tempo Estimado</CardTitle>
                </CardHeader>
                <CardContent>
                  {eta ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <Clock className="h-8 w-8 text-blue-600" />
                        <div>
                          <p className="text-3xl font-bold">{Math.ceil(eta / 60)} min</p>
                          <p className="text-sm text-muted-foreground">
                            {ride.status === 'accepted' ? 'até a coleta' : 'até o destino'}
                          </p>
                        </div>
                      </div>
                      {distance && (
                        <div className="flex items-center gap-3 pt-3 border-t">
                          <Navigation className="h-6 w-6 text-muted-foreground" />
                          <div>
                            <p className="text-xl font-semibold">{(distance / 1000).toFixed(1)} km</p>
                            <p className="text-sm text-muted-foreground">distância restante</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">Calculando...</p>
                  )}
                </CardContent>
              </Card>
            )}

            {ride.status === 'pending' && (
              <Card>
                <CardContent className="py-8 text-center">
                  <Car className="h-12 w-12 text-muted-foreground mx-auto mb-4 animate-pulse" />
                  <p className="text-muted-foreground">
                    Procurando motoristas disponíveis próximos a você...
                  </p>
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
