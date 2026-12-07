"use client";

import { useEffect } from "react";

import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
  useMap,
} from "react-leaflet";

import L from "leaflet";

import "leaflet/dist/leaflet.css";

const markerIcon = L.icon({
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",

  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",

  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",

  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

function MapClickHandler({ onSelect, disabled }) {
  useMapEvents({
    click(e) {
      if (disabled) return;

      onSelect({
        latitude: Number(e.latlng.lat.toFixed(7)),
        longitude: Number(e.latlng.lng.toFixed(7)),
      });
    },
  });

  return null;
}

function MapResizeHandler() {
  const map = useMap();

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });

    observer.observe(map.getContainer());

    return () => observer.disconnect();
  }, [map]);

  return null;
}

export default function LocationPicker({
  latitude,
  longitude,
  onSelect,
  disabled = false,
}) {
  const hasLocation =
    latitude !== null && longitude !== null;

  // Default map location: Jaipur
  const defaultCenter = [26.9124, 75.7873];

  const position = hasLocation
    ? [latitude, longitude]
    : defaultCenter;

  return (
    <div className="relative z-0 overflow-hidden rounded-xl border border-slate-200">

      <MapContainer
        center={position}
        zoom={13}
        scrollWheelZoom={false}
        className="h-70 w-full sm:h-87.5"
      >

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapResizeHandler />

        <MapClickHandler
          onSelect={onSelect}
          disabled={disabled}
        />

        {hasLocation && (
          <Marker
            position={[latitude, longitude]}
            icon={markerIcon}
            draggable={!disabled}
            eventHandlers={{
              dragend: (event) => {
                if (disabled) return;

                const marker = event.target;

                const location = marker.getLatLng();

                onSelect({
                  latitude: Number(
                    location.lat.toFixed(7)
                  ),

                  longitude: Number(
                    location.lng.toFixed(7)
                  ),
                });
              },
            }}
          />
        )}

      </MapContainer>

    </div>
  );
}