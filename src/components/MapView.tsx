"use client";

import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { useEffect } from "react";
import Link from "next/link";

// Fix default marker icon path
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Custom amber pin
const amberIcon = L.divIcon({
  className: "impacto-marker",
  html: `<div style="
    width:36px;height:36px;border-radius:50% 50% 50% 0;
    background:linear-gradient(135deg,#f59e0b,#d97706);
    transform:rotate(-45deg);
    box-shadow:0 4px 12px rgba(217,119,6,.5);
    border:3px solid white;
    display:flex;align-items:center;justify-content:center;
  "><div style="width:10px;height:10px;border-radius:50%;background:white;transform:rotate(45deg)"></div></div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -36],
});

interface EventPin {
  id: string;
  title: string;
  latitude: number;
  longitude: number;
  location_name: string;
}

interface MapViewProps {
  events: EventPin[];
  center?: [number, number];
  zoom?: number;
  className?: string;
  height?: string;
}

const FitBounds = ({ events }: { events: EventPin[] }) => {
  const map = useMap();
  useEffect(() => {
    if (events.length === 0) return;
    if (events.length === 1) {
      map.setView([events[0].latitude, events[0].longitude], 13);
    } else {
      const bounds = L.latLngBounds(events.map(e => [e.latitude, e.longitude] as [number, number]));
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
    }
  }, [events, map]);
  return null;
};

export const MapView = ({ events, center = [22.9734, 78.6569], zoom = 5, className = "", height = "500px" }: MapViewProps) => {
  return (
    <div className={`overflow-hidden rounded-2xl border border-white/60 shadow-card ${className}`} style={{ height }}>
      <MapContainer center={center} zoom={zoom} style={{ height: "100%", width: "100%" }} scrollWheelZoom>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds events={events} />
        {events.map(e => (
          <Marker key={e.id} position={[e.latitude, e.longitude]} icon={amberIcon}>
            <Popup>
              <div className="space-y-1">
                <p className="font-semibold text-navy">{e.title}</p>
                <p className="text-xs text-muted-foreground">{e.location_name}</p>
                <Link href={`/events/${e.id}`} className="text-xs font-mono uppercase tracking-wider text-amber hover:underline">
                  View details →
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};
