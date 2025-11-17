import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { MapView } from "@/components/Map";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { ArrowLeft, MapPin, DollarSign, Clock, Navigation, CheckCircle } from "lucide-react";

interface AvailableRide {
  id: number;
  rideCode: string;
  passengerName: string;
  originAddress: string;
  originLat: number;
  originLng: number;
  destinationAddress: string;
  destinationLat: number;
  destinationLng: number;
  distance: number;
  price: number;
  estimatedDuration: number;
}

export default function AvailableRides() {
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
  const directionsRendererRef = useRef<google.maps.DirectionsRenderer | null>(null);
  
  const [driverLocation, setDriverLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [availableRides, setAvailableRides] = useState<AvailableRide[]>([]);
  const [selectedRide, setSelectedRide] = useState<AvailableRide | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(true);

  const { data: profile } = trpc.driver.getProfile.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const acceptRide = trpc.ride.acceptRide.useMutation({
    onSuccess: (data: any) => {
      toast.success('Corrida aceita com sucesso!');
      // Redirect to active ride page
      if (selectedRide) {
        setLocation(`/driver/active/${selectedRide.rideCode}`);
      }
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });

  // Get driver's current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setDriverLocation({ lat, lng });
          setIsLoadingLocation(false);
          
          if (mapRef.current) {
            mapRef.current.setCenter({ lat, lng });
            
            // Add driver marker
            new window.google.maps.marker.AdvancedMarkerElement({
              map: mapRef.current,
              position: { lat, lng },
              title: "Sua localização",
            });
          }

          // Search for available rides (mock data for now)
          searchNearbyRides(lat, lng);
        },
        (error) => {
          console.error("Error getting location:", error);
          toast.error("Não foi possível obter sua localização");
          setIsLoadingLocation(false);
        }
      );
    } else {
      toast.error("Geolocalização não suportada pelo navegador");
      setIsLoadingLocation(false);
    }
  }, []);

  const searchNearbyRides = (driverLat: number, driverLng: number) => {
    // Mock data - In production, this would call the backend API
    const mockRides: AvailableRide[] = [
      {
        id: 1,
        rideCode: "RIDE001A",
        passengerName: "Ana Silva",
        originAddress: "Av. Paulista, 1000 - São Paulo, SP",
        originLat: -23.5629,
        originLng: -46.6544,
        destinationAddress: "Rua Augusta, 500 - São Paulo, SP",
        destinationLat: -23.5505,
        destinationLng: -46.6333,
        distance: 2500,
        price: 1700,
        estimatedDuration: 15,
      },
      {
        id: 2,
        rideCode: "RIDE002B",
        passengerName: "Carlos Santos",
        originAddress: "Av. Brigadeiro Faria Lima, 2000 - São Paulo, SP",
        originLat: -23.5781,
        originLng: -46.6819,
        destinationAddress: "Shopping Iguatemi - São Paulo, SP",
        destinationLat: -23.5746,
        destinationLng: -46.6889,
        distance: 1800,
        price: 1500,
        estimatedDuration: 10,
      },
      {
        id: 3,
        rideCode: "RIDE003C",
        passengerName: "Maria Oliveira",
        originAddress: "Av. Rebouças, 3000 - São Paulo, SP",
        originLat: -23.5644,
        originLng: -46.6692,
        destinationAddress: "Parque Ibirapuera - São Paulo, SP",
        destinationLat: -23.5875,
        destinationLng: -46.6575,
        distance: 3200,
        price: 1820,
        estimatedDuration: 18,
      },
    ];

    setAvailableRides(mockRides);

    // Add markers for each ride
    if (mapRef.current) {
      mockRides.forEach((ride) => {
        const marker = new window.google.maps.marker.AdvancedMarkerElement({
          map: mapRef.current,
          position: { lat: ride.originLat, lng: ride.originLng },
          title: `Corrida ${ride.rideCode}`,
        });
        markersRef.current.push(marker);
      });
    }
  };

  const handleMapReady = (map: google.maps.Map) => {
    mapRef.current = map;
    
    // Initialize directions renderer
    directionsRendererRef.current = new window.google.maps.DirectionsRenderer({
      map: map,
      suppressMarkers: true,
    });
  };

  const handleSelectRide = async (ride: AvailableRide) => {
    setSelectedRide(ride);

    if (!mapRef.current || !driverLocation) return;

    try {
      const directionsService = new window.google.maps.DirectionsService();
      
      // Calculate route from driver to pickup location
      const result = await new Promise<google.maps.DirectionsResult>((resolve, reject) => {
        directionsService.route(
          {
            origin: { lat: driverLocation.lat, lng: driverLocation.lng },
            destination: { lat: ride.originLat, lng: ride.originLng },
            travelMode: window.google.maps.TravelMode.DRIVING,
          },
          (result, status) => {
            if (status === "OK" && result) {
              resolve(result);
            } else {
              reject(new Error("Não foi possível calcular a rota"));
            }
          }
        );
      });

      // Display route on map
      directionsRendererRef.current?.setDirections(result);

      // Center map on route
      const bounds = new window.google.maps.LatLngBounds();
      bounds.extend({ lat: driverLocation.lat, lng: driverLocation.lng });
      bounds.extend({ lat: ride.originLat, lng: ride.originLng });
      mapRef.current.fitBounds(bounds);
    } catch (error) {
      console.error("Error calculating route:", error);
      toast.error("Erro ao calcular rota");
    }
  };

  const handleAcceptRide = () => {
    if (!selectedRide) return;
    
    acceptRide.mutate({
      rideCode: selectedRide.rideCode,
    });
  };

  if (!profile) {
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
          <Alert>
            <AlertDescription>
              Você precisa completar seu cadastro antes de aceitar corridas.
              <Button className="ml-4" onClick={() => setLocation('/driver/profile')}>
                Completar Cadastro
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  if (profile.subscriptionStatus !== 'active') {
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
          <Alert>
            <AlertDescription>
              Você precisa ter uma assinatura ativa para aceitar corridas.
              <Button className="ml-4" onClick={() => setLocation('/driver/subscription')}>
                Ativar Assinatura
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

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
          <h2 className="text-3xl font-bold mb-2">Corridas Disponíveis</h2>
          <p className="text-muted-foreground">Selecione uma corrida para aceitar</p>
        </div>

        {isLoadingLocation ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Obtendo sua localização...</p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Left Panel - Available Rides List */}
            <div className="lg:col-span-1 space-y-4">
              {availableRides.length > 0 ? (
                availableRides.map((ride) => (
                  <Card
                    key={ride.id}
                    className={`cursor-pointer transition-all ${
                      selectedRide?.id === ride.id
                        ? 'border-green-600 bg-green-50 dark:bg-green-950 shadow-lg'
                        : 'hover:border-green-300 hover:shadow-md'
                    }`}
                    onClick={() => handleSelectRide(ride)}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg">{ride.rideCode}</CardTitle>
                          <CardDescription>Passageiro: {ride.passengerName}</CardDescription>
                        </div>
                        <Badge className="bg-green-600">
                          R$ {(ride.price / 100).toFixed(2)}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-2">
                        <div className="flex items-start gap-2">
                          <MapPin className="h-4 w-4 text-green-600 mt-1 flex-shrink-0" />
                          <div className="text-sm">
                            <p className="font-medium">Origem</p>
                            <p className="text-muted-foreground">{ride.originAddress}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <MapPin className="h-4 w-4 text-red-600 mt-1 flex-shrink-0" />
                          <div className="text-sm">
                            <p className="font-medium">Destino</p>
                            <p className="text-muted-foreground">{ride.destinationAddress}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t text-sm">
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Navigation className="h-4 w-4" />
                          {(ride.distance / 1000).toFixed(1)} km
                        </div>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          ~{ride.estimatedDuration} min
                        </div>
                      </div>

                      {selectedRide?.id === ride.id && (
                        <Button
                          className="w-full"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAcceptRide();
                          }}
                          disabled={acceptRide.isPending}
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          {acceptRide.isPending ? "Aceitando..." : "Aceitar Corrida"}
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">Nenhuma corrida disponível no momento</p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Aguarde novas solicitações de passageiros próximos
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
                    initialCenter={driverLocation || { lat: -23.5505, lng: -46.6333 }}
                    initialZoom={14}
                    onMapReady={handleMapReady}
                  />
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
