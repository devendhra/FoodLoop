"use client";

import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import Link from "next/link";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { pinIcon, type LatLng } from "./map-picker";
import type { DonationDTO } from "@/types";

const userIcon = L.divIcon({
  className: "",
  html: '<div style="width:16px;height:16px;border-radius:50%;background:#2563eb;border:3px solid #fff;box-shadow:0 0 0 4px rgba(37,99,235,.25)"></div>',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

function FitBounds({ points }: { points: LatLng[] }) {
  const map = useMap();
  useEffect(() => {
    if (!points.length) return;
    if (points.length === 1) map.setView([points[0].lat, points[0].lng], 13);
    else map.fitBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng] as [number, number])), { padding: [40, 40], maxZoom: 14 });
  }, [points, map]);
  return null;
}

interface Props {
  donations: DonationDTO[];
  userLocation?: LatLng;
  className?: string;
}

export default function DonationsMap({ donations, userLocation, className }: Props) {
  const points = [...donations.map((d) => d.location), ...(userLocation ? [userLocation] : [])];
  return (
    <MapContainer center={[20.5937, 78.9629]} zoom={5} className={className ?? "h-[480px] w-full rounded-2xl"} aria-label="Map of available food donations">
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <FitBounds points={points} />
      {userLocation && (
        <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
          <Popup>You are here</Popup>
        </Marker>
      )}
      {donations.map((d) => (
        <Marker key={d.id} position={[d.location.lat, d.location.lng]} icon={pinIcon}>
          <Popup>
            <p className="m-0 font-bold">{d.title}</p>
            <p className="m-0 text-xs">{d.quantityMeals} meals</p>
            <Link href={`/find-food/${d.id}`} className="text-xs font-semibold text-green-700">
              View details
            </Link>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
