export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

export type ExpiryTone = "green" | "amber" | "red";

export function expiryInfo(expiresAt: string, now = Date.now()): { label: string; tone: ExpiryTone; ms: number } {
  const ms = new Date(expiresAt).getTime() - now;
  if (ms <= 0) return { label: "Expired", tone: "red", ms };
  const mins = Math.floor(ms / 60_000);
  const hours = Math.floor(mins / 60);
  const label = hours >= 48 ? `${Math.floor(hours / 24)} days` : hours >= 1 ? `${hours} hr${hours > 1 ? "s" : ""}` : `${Math.max(mins, 1)} min`;
  return { label, tone: hours < 2 ? "red" : hours < 6 ? "amber" : "green", ms };
}

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

export const formatTime = (iso: string) => new Date(iso).toLocaleTimeString("en-IN", { timeStyle: "short" });
