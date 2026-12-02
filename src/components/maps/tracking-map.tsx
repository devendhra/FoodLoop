"use client";

import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import L from "leaflet";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import { pinIcon } from "./map-picker";
import type { GeoPoint } from "@/types";

const deliveryIcon = L.divIcon({
  className: "",
  html: '<div style="width:28px;height:28px;border-radius:50% 50% 50% 0;background:#F59E0B;transform:rotate(-45deg);border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.35)"></div>',
  iconSize: [28, 28],
  iconAnchor: [14, 28],
});

function Fit({ points }: { points: GeoPoint[] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 1) map.setView([points[0].lat, points[0].lng], 14);
    else map.fitBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng] as [number, number])), { padding: [40, 40] });
  }, [points, map]);
  return null;
}

interface Props {
  pickup: GeoPoint;
  pickupLabel: string;
  delivery?: GeoPoint;
  deliveryLabel?: string;
  className?: string;
}

export default function TrackingMap({ pickup, pickupLabel, delivery, deliveryLabel, className }: Props) {
  const points = delivery ? [pickup, delivery] : [pickup];
  return (
    <MapContainer center={[pickup.lat, pickup.lng]} zoom={13} scrollWheelZoom={false} className={className ?? "h-72 w-full rounded-2xl"} aria-label="Pickup and delivery map">
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <Fit points={points} />
      <Marker position={[pickup.lat, pickup.lng]} icon={pinIcon}>
        <Popup>Pickup: {pickupLabel}</Popup>
      </Marker>
      {delivery && (
        <>
          <Marker position={[delivery.lat, delivery.lng]} icon={deliveryIcon}>
            <Popup>Delivery: {deliveryLabel}</Popup>
          </Marker>
          <Polyline positions={[[pickup.lat, pickup.lng], [delivery.lat, delivery.lng]]} pathOptions={{ color: "#237A42", weight: 4, dashArray: "8 10" }} />
        </>
      )}
    </MapContainer>
  );
}
