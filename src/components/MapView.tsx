"use client";
import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MarkerClusterGroup } from "leaflet.markercluster";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";

export interface MapVenue { id: string; name: string; address: string | null; lat: number; lng: number; count: number; href: string; directions: string; labels: { concerts: string; details: string; directions: string } }

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export default function MapView({ venues, height = 420 }: { venues: MapVenue[]; height?: number }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!el.current || !venues.length) return;
    const map = L.map(el.current, { scrollWheelZoom: false }).setView([13.04, 80.25], 12);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "&copy; OpenStreetMap contributors" }).addTo(map);
    const cluster = new MarkerClusterGroup({ animate: false });
    for (const v of venues) {
      const m = L.marker([v.lat, v.lng], { icon: L.divIcon({ className: "", html: '<div class="venue-pin"></div>', iconSize: [26, 26], iconAnchor: [13, 26] }), title: v.name });
      m.bindPopup(`<strong>${esc(v.name)}</strong><br>${v.address ? esc(v.address) + "<br>" : ""}${v.count} ${esc(v.labels.concerts)}<br><a href="${esc(v.href)}">${esc(v.labels.details)}</a> | <a href="${esc(v.directions)}" target="_blank" rel="noopener noreferrer">${esc(v.labels.directions)}</a>`);
      cluster.addLayer(m);
    }
    map.addLayer(cluster as unknown as L.Layer);
    if (venues.length > 1) map.fitBounds(cluster.getBounds().pad(0.2)); else map.setView([venues[0].lat, venues[0].lng], 15);
    return () => { map.remove(); };
  }, [venues]);
  return <div ref={el} style={{ height }} className="w-full overflow-hidden rounded-2xl border border-line" role="region" aria-label="Map" />;
}
