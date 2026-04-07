'use client';

import React, { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';
import { WARDS, generateHotspots, type Hotspot } from '@/lib/mockData';

interface LeafletAdminMapProps {
  activeLayer: 'hotspots' | 'rainfall' | 'wards';
}

const RISK_COLORS: Record<number, string> = {
  1: '#22c55e',
  2: '#f59e0b',
  3: '#f97316',
  4: '#ef4444',
};

export default function LeafletAdminMap({ activeLayer }: LeafletAdminMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<unknown>(null);
  const markersRef = useRef<unknown[]>([]);
  const layerGroupRef = useRef<unknown>(null);
  const rainLayersRef = useRef<unknown[]>([]);
  const animFrameRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !mapRef.current || mapInstanceRef.current) return;

    const initMap = async () => {
      const L = (await import('leaflet')).default;

      const container = mapRef.current! as HTMLElement & { _leaflet_id?: number };
      if (container._leaflet_id) {
        delete container._leaflet_id;
      }

      const map = L.map(mapRef.current!, {
        center: [19.065, 72.878],
        zoom: 12,
        zoomControl: true,
        attributionControl: false,
      });

      // Dark base tile layer
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        subdomains: 'abcd',
        maxZoom: 19,
      }).addTo(map);

      mapInstanceRef.current = map;

      // ── RainViewer radar animation ──────────────────────────────────────
      try {
        const rvRes = await fetch('https://api.rainviewer.com/public/weather-maps.json');
        const rvData = await rvRes.json();
        const frames: { time: number; path: string }[] = [
          ...(rvData?.radar?.past ?? []).slice(-4),
          ...(rvData?.radar?.nowcast ?? []).slice(0, 2),
        ];

        if (frames.length > 0) {
          const layers: ReturnType<typeof L.tileLayer>[] = frames.map((frame) =>
            L.tileLayer(
              `https://tilecache.rainviewer.com${frame.path}/256/{z}/{x}/{y}/2/1_1.png`,
              { opacity: 0, tileSize: 256, zIndex: 5 }
            )
          );

          layers.forEach((layer) => layer.addTo(map));
          rainLayersRef.current = layers;

          let currentIdx = 0;
          const animate = () => {
            layers.forEach((l, i) => {
              (l as { setOpacity: (o: number) => void }).setOpacity(i === currentIdx ? 0.55 : 0);
            });
            currentIdx = (currentIdx + 1) % layers.length;
          };

          animate();
          animFrameRef.current = setInterval(animate, 800);
        }
      } catch {
        // RainViewer unavailable — continue without radar
      }
      // ────────────────────────────────────────────────────────────────────

      // Generate hotspots
      const hotspots = generateHotspots();
      const layerGroup = L.layerGroup().addTo(map);
      layerGroupRef.current = layerGroup;

      hotspots.forEach((hs: Hotspot) => {
        const color = RISK_COLORS[hs.riskLevel];
        const size = hs.riskLevel === 4 ? 10 : hs.riskLevel === 3 ? 8 : hs.riskLevel === 2 ? 6 : 5;
        const icon = L.divIcon({
          className: '',
          html: `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${color};opacity:0.85;border:1px solid ${color}40;"></div>`,
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
        });
        const marker = L.marker([hs.lat, hs.lng], { icon })
          .bindPopup(
            `<div style="font-family:DM Sans,sans-serif;font-size:12px;color:#e2e8f0;background:#1a2234;padding:8px 12px;border-radius:8px;border:1px solid #2d3a52;">
              <strong style="color:#38bdf8">${hs.label}</strong><br/>
              Ward: ${hs.wardId.replace('-', ' ').replace('ward', 'Ward ')}<br/>
              Risk: Level ${hs.riskLevel}<br/>
              Water depth: ${hs.waterDepthCm} cm
            </div>`,
            { className: 'custom-popup' }
          );
        layerGroup.addLayer(marker);
      });

      WARDS.forEach((ward) => {
        const color = RISK_COLORS[ward.riskLevel];
        const labelIcon = L.divIcon({
          className: '',
          html: `<div style="font-family:DM Sans,sans-serif;font-size:11px;font-weight:600;color:${color};background:rgba(10,16,30,0.85);border:1px solid ${color}40;border-radius:6px;padding:3px 7px;white-space:nowrap;">${ward.name} · L${ward.riskLevel}</div>`,
          iconSize: [80, 20],
          iconAnchor: [40, 10],
        });
        L.marker([ward.lat + 0.012, ward.lng], { icon: labelIcon }).addTo(map);
      });
    };

    initMap();

    return () => {
      if (animFrameRef.current) clearInterval(animFrameRef.current);
      if (mapInstanceRef.current) {
        (mapInstanceRef.current as { remove: () => void }).remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  return (
    <div
      ref={mapRef}
      className="w-full h-full"
      style={{ minHeight: 360, background: 'hsl(222,47%,8%)' }}
      aria-label="City flood risk map showing 2647 hotspot markers across 12 wards with RainViewer radar overlay"
    />
  );
}