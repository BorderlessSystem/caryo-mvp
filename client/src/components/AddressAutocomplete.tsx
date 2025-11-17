import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPin } from "lucide-react";

interface AddressAutocompleteProps {
  label: string;
  placeholder: string;
  onPlaceSelected: (place: {
    address: string;
    lat: number;
    lng: number;
  }) => void;
  value?: string;
  disabled?: boolean;
}

export function AddressAutocomplete({
  label,
  placeholder,
  onPlaceSelected,
  value = '',
  disabled = false,
}: AddressAutocompleteProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
  const [inputValue, setInputValue] = useState(value);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    if (!inputRef.current || !window.google) return;

    // Initialize autocomplete
    autocompleteRef.current = new window.google.maps.places.Autocomplete(
      inputRef.current,
      {
        componentRestrictions: { country: "br" }, // Restrict to Brazil
        fields: ["formatted_address", "geometry", "name"],
      }
    );

    // Listen for place selection
    const listener = autocompleteRef.current.addListener("place_changed", () => {
      const place = autocompleteRef.current?.getPlace();
      
      if (!place || !place.geometry || !place.geometry.location) {
        console.error("No valid place selected");
        return;
      }

      const address = place.formatted_address || place.name || "";
      const lat = place.geometry.location.lat();
      const lng = place.geometry.location.lng();

      setInputValue(address);
      onPlaceSelected({ address, lat, lng });
    });

    return () => {
      if (listener) {
        window.google.maps.event.removeListener(listener);
      }
    };
  }, [onPlaceSelected]);

  return (
    <div className="space-y-2">
      <Label htmlFor={label}>
        <MapPin className="inline h-4 w-4 mr-1" />
        {label}
      </Label>
      <Input
        ref={inputRef}
        id={label}
        type="text"
        placeholder={placeholder}
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        disabled={disabled}
      />
    </div>
  );
}
