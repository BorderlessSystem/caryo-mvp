import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { MapView } from "@/components/Map";
import { AddressAutocomplete } from "@/components/AddressAutocomplete";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { PAYMENT_METHODS } from "@/const";
import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { ArrowLeft, MapPin, DollarSign, Clock, User, Star, Car, Navigation } from "lucide-react";

interface LocationData {
  address: string;
  lat: number;
  lng: number;
}

interface AvailableDriver {
  id: number;
  name: string;
  carBrand: string;
  carModel: string;
  carColor: string;
  carPlate: string;
  rating: number;
  distance: number;
  paymentMethods: string[];
}

export default function RequestRide() {
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const mapRef = useRef<google.maps.Map | null>(null);
  const directionsRendererRef = useRef<google.maps.DirectionsRenderer | null>(null);
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
  
  const [origin, setOrigin] = useState<LocationData | null>(null);
  const [destination, setDestination] = useState<LocationData | null>(null);
  const [routeInfo, setRouteInfo] = useState<{
    distance: number;
    duration: number;
    price: number;
  } | null>(null);
  const [availableDrivers, setAvailableDrivers] = useState<AvailableDriver[]>([]);
  const [selectedDriver, setSelectedDriver] = useState<number | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const { data: profile } = trpc.passenger.getProfile.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const createRide = trpc.ride.createRide.useMutation({
    onSuccess: (data: any) => {
      toast.success(`Corrida solicitada! Código: ${data.rideCode}`);
      // Redirect to tracking page
      setTimeout(() => {
        setLocation(`/passenger/track/${data.rideCode}`);
      }, 1500);
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });

  // Get user's current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userLat = position.coords.latitude;
          const userLng = position.coords.longitude;
          
          // Reverse geocode to get address
          if (window.google && mapRef.current) {
            const geocoder = new window.google.maps.Geocoder();
            geocoder.geocode(
              { location: { lat: userLat, lng: userLng } },
              (results, status) => {
                if (status === "OK" && results && results[0]) {
                  setOrigin({
                    address: results[0].formatted_address,
                    lat: userLat,
                    lng: userLng,
                  });
                  mapRef.current?.setCenter({ lat: userLat, lng: userLng });
                }
              }
            );
          }
        },
        (error) => {
          console.error("Error getting location:", error);
          toast.error("Não foi possível obter sua localização");
        }
      );
    }
  }, [mapRef.current]);

  const handleMapReady = (map: google.maps.Map) => {
    mapRef.current = map;
    
    // Initialize directions renderer
    directionsRendererRef.current = new window.google.maps.DirectionsRenderer({
      map: map,
      suppressMarkers: true, // We'll add custom markers
    });
  };

  const calculateRoute = async () => {
    if (!origin || !destination || !mapRef.current) {
      toast.error("Selecione origem e destino");
      return;
    }

    setIsCalculating(true);

    try {
      const directionsService = new window.google.maps.DirectionsService();
      
      const result = await new Promise<google.maps.DirectionsResult>((resolve, reject) => {
        directionsService.route(
          {
            origin: { lat: origin.lat, lng: origin.lng },
            destination: { lat: destination.lat, lng: destination.lng },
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

      // Extract distance and duration
      const route = result.routes[0];
      const leg = route.legs[0];
      const distanceMeters = leg.distance?.value || 0;
      const durationSeconds = leg.duration?.value || 0;

      // Calculate price (R$15 até 3km + R$0,80 a cada 100m adicional)
      const basePrice = 1500; // R$15 in cents
      const baseDist = 3000; // 3km in meters
      const additionalMeters = Math.max(0, distanceMeters - baseDist);
      const additionalPrice = Math.ceil(additionalMeters / 100) * 80; // R$0.80 per 100m
      const totalPrice = basePrice + additionalPrice;

      setRouteInfo({
        distance: distanceMeters,
        duration: durationSeconds,
        price: totalPrice,
      });

      // Clear previous markers
      markersRef.current.forEach(marker => marker.map = null);
      markersRef.current = [];

      // Add origin marker
      const originMarker = new window.google.maps.marker.AdvancedMarkerElement({
        map: mapRef.current,
        position: { lat: origin.lat, lng: origin.lng },
        title: "Origem",
      });
      markersRef.current.push(originMarker);

      // Add destination marker
      const destMarker = new window.google.maps.marker.AdvancedMarkerElement({
        map: mapRef.current,
        position: { lat: destination.lat, lng: destination.lng },
        title: "Destino",
      });
      markersRef.current.push(destMarker);

      // Search for available drivers (mock data for now)
      // In production, this would call the backend API
      const mockDrivers: AvailableDriver[] = [
        {
          id: 1,
          name: "João Silva",
          carBrand: "Toyota",
          carModel: "Corolla",
          carColor: "Prata",
          carPlate: "ABC-1234",
          rating: 4.8,
          distance: 1200,
          paymentMethods: ["pix", "cash", "card"],
        },
        {
          id: 2,
          name: "Maria Santos",
          carBrand: "Honda",
          carModel: "Civic",
          carColor: "Preto",
          carPlate: "XYZ-5678",
          rating: 4.9,
          distance: 800,
          paymentMethods: ["pix", "card"],
        },
        {
          id: 3,
          name: "Pedro Costa",
          carBrand: "Chevrolet",
          carModel: "Onix",
          carColor: "Branco",
          carPlate: "DEF-9012",
          rating: 4.7,
          distance: 1500,
          paymentMethods: ["cash", "pix"],
        },
      ];

      setAvailableDrivers(mockDrivers);
      toast.success("Rota calculada com sucesso!");
    } catch (error) {
      console.error("Error calculating route:", error);
      toast.error("Erro ao calcular rota");
    } finally {
      setIsCalculating(false);
    }
  };

  const handleRequestRide = () => {
    if (!origin || !destination || !selectedDriver || !routeInfo) {
      toast.error("Selecione um motorista");
      return;
    }

    createRide.mutate({
      driverId: selectedDriver,
      originAddress: origin.address,
      originLatitude: origin.lat.toString(),
      originLongitude: origin.lng.toString(),
      destinationAddress: destination.address,
      destinationLatitude: destination.lat.toString(),
      destinationLongitude: destination.lng.toString(),
      distanceMeters: routeInfo.distance,
    });
  };

  if (!profile) {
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
              Você precisa completar seu cadastro antes de solicitar uma corrida.
              <Button className="ml-4" onClick={() => setLocation('/passenger/profile')}>
                Completar Cadastro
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
          <Button variant="ghost" size="sm" onClick={() => setLocation('/passenger')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
          <h1 className="text-2xl font-bold text-blue-600">Caryo</h1>
        </div>
      </header>

      <div className="container py-8">
        <div className="mb-6">
          <h2 className="text-3xl font-bold mb-2">Solicitar Corrida</h2>
          <p className="text-muted-foreground">Escolha origem, destino e selecione um motorista</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Panel - Form */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Detalhes da Corrida</CardTitle>
                <CardDescription>Informe origem e destino</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <AddressAutocomplete
                  label="Origem"
                  placeholder="Digite o endereço de origem"
                  onPlaceSelected={setOrigin}
                  value={origin?.address}
                />

                <AddressAutocomplete
                  label="Destino"
                  placeholder="Digite o endereço de destino"
                  onPlaceSelected={setDestination}
                  value={destination?.address}
                />

                <Button
                  className="w-full"
                  onClick={calculateRoute}
                  disabled={!origin || !destination || isCalculating}
                >
                  <Navigation className="h-4 w-4 mr-2" />
                  {isCalculating ? "Calculando..." : "Calcular Rota"}
                </Button>
              </CardContent>
            </Card>

            {routeInfo && (
              <Card>
                <CardHeader>
                  <CardTitle>Informações da Rota</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Distância</span>
                    <span className="font-medium">{(routeInfo.distance / 1000).toFixed(2)} km</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Tempo estimado</span>
                    <span className="font-medium">{Math.ceil(routeInfo.duration / 60)} min</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t">
                    <span className="text-lg font-semibold">Preço</span>
                    <span className="text-2xl font-bold text-blue-600">
                      R$ {(routeInfo.price / 100).toFixed(2)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}

            {availableDrivers.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Motoristas Disponíveis</CardTitle>
                  <CardDescription>{availableDrivers.length} motoristas encontrados</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {availableDrivers.map((driver) => (
                    <div
                      key={driver.id}
                      className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                        selectedDriver === driver.id
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950'
                          : 'hover:border-blue-300'
                      }`}
                      onClick={() => setSelectedDriver(driver.id)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-medium">{driver.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {driver.carBrand} {driver.carModel} - {driver.carColor}
                          </p>
                          <p className="text-xs text-muted-foreground">{driver.carPlate}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm font-medium">{driver.rating.toFixed(1)}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {(driver.distance / 1000).toFixed(1)} km de distância
                      </div>
                    </div>
                  ))}

                  <Button
                    className="w-full"
                    onClick={handleRequestRide}
                    disabled={!selectedDriver || createRide.isPending}
                  >
                    {createRide.isPending ? "Solicitando..." : "Solicitar Corrida"}
                  </Button>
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
                  initialCenter={{ lat: -23.5505, lng: -46.6333 }} // São Paulo
                  initialZoom={13}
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
