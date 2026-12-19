import type { LatLngExpression, LayerGroup, Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { useEffect, useRef, useState } from "react";

import type { HouseSummary } from "@/api/generated/types.gen";

const ROYAN_CENTER: LatLngExpression = [45.6276, -1.0299];

export const HouseMap = ({ houses }: { houses: HouseSummary[] }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<LeafletMap | null>(null);

  useEffect(() => {
    let cancelled = false;
    let instance: LeafletMap | null = null;
    void import("leaflet").then((L) => {
      if (cancelled || containerRef.current === null) {
        return;
      }
      instance = L.map(containerRef.current).setView(ROYAN_CENTER, 13);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; contributeurs OpenStreetMap",
        maxZoom: 19,
      }).addTo(instance);
      setMap(instance);
    });
    return () => {
      cancelled = true;
      instance?.remove();
    };
  }, []);

  useEffect(() => {
    if (map === null) {
      return;
    }
    let cancelled = false;
    let layer: LayerGroup | null = null;
    void import("leaflet").then((L) => {
      if (cancelled) {
        return;
      }
      layer = L.layerGroup().addTo(map);
      const icon = L.icon({
        iconUrl: markerIcon,
        iconRetinaUrl: markerIcon2x,
        shadowUrl: markerShadow,
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41],
      });
      const points: [number, number][] = [];
      for (const house of houses) {
        const point: [number, number] = [house.latitude, house.longitude];
        const popup = document.createElement("div");
        const link = document.createElement("a");
        link.href = `/maisons/${house.id}`;
        link.textContent = house.name;
        popup.appendChild(link);
        L.marker(point, { icon }).addTo(layer).bindPopup(popup);
        points.push(point);
      }
      if (points.length > 0) {
        map.fitBounds(points, { padding: [30, 30], maxZoom: 15 });
      }
    });
    return () => {
      cancelled = true;
      layer?.remove();
    };
  }, [map, houses]);

  return <div ref={containerRef} className="h-96 w-full rounded-lg border" />;
};
