'use client';

import React, { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';
import { useRealtimeSensors, type DbDrainSensor } from '@/lib/useRealtimeSensors';

const SENSOR_COLORS: Record<string, string> = {
  blocked: '#ef4444',
  partial: '#f59e0b',
  clear: '#22c55e',
  offline: '#6b7280',
};

export default function LeafletOfficerMap() {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<unknown>(null);
  const markersRef = useRef<unknown[]>([]);
  const rainLayersRef = useRef<unknown[]>([]);
  const animFrameRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { sensors } = useRealtimeSensors('ward-05');

  // Initialize map once
  useEffect(() => {
    if (typeof window === 'undefined' || !mapRef.current || mapInstanceRef.current) return;

    const initMap = async () => {
      const L = (await import('leaflet')).default;

      const container = mapRef.current! as HTMLElement & { _leaflet_id?: number };
      if (container._leaflet_id) {
        delete container._leaflet_id;
      }

      const map = L.map(mapRef.current!, {
        center: [19.055, 72.859],
        zoom: 14,
        zoomControl: true,
        attributionControl: false,
      });

      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        subdomains: 'abcd',
        maxZoom: 19,
      }).addTo(map);

      mapInstanceRef.current = map;

      // Ward 05 boundary
      const wardBounds: [number, number][] = [
        [19.060, 72.850], [19.060, 72.870],
        [19.048, 72.870], [19.048, 72.850],
      ];
      L.polygon(wardBounds, {
        color: '#f97316',
        fillColor: '#f97316',
        fillOpacity: 0.05,
        weight: 1.5,
        dashArray: '6 4',
      }).addTo(map);

      const wardLabelIcon = L.divIcon({
        className: '',
        html: `<div style="font-family:DM Sans,sans-serif;font-size:13px;font-weight:700;color:#f97316;background:rgba(10,16,30,0.85);border:1px solid rgba(249,115,22,0.3);border-radius:8px;padding:4px 10px;">Ward 05 — West Zone</div>`,
        iconSize: [160, 26],
        iconAnchor: [80, 13],
      });
      L.marker([19.054, 72.860], { icon: wardLabelIcon }).addTo(map);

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

  // Update sensor markers whenever real-time data changes
  useEffect(() => {
    if (!mapInstanceRef.current || sensors.length === 0) return;

    const updateMarkers = async () => {
      const L = (await import('leaflet')).default;
      const map = mapInstanceRef.current as { addLayer: (l: unknown) => void; removeLayer: (l: unknown) => void };

      markersRef.current.forEach((m) => map.removeLayer(m));
      markersRef.current = [];

      sensors.forEach((sensor: DbDrainSensor) => {
        if (sensor?.lat == null || sensor?.lng == null) return;

        const color = SENSOR_COLORS?.[sensor?.status] ?? '#6b7280';
        const isBlocked = sensor?.status === 'blocked';
        const isOffline = sensor?.status === 'offline';

        const icon = L.divIcon({
          className: '',
          html: `<div style="
            width:14px;height:14px;border-radius:3px;
            background:${color};
            border:2px solid ${color}80;
            ${isBlocked ? 'box-shadow:0 0 8px ' + color + '60;' : ''}
            ${isOffline ? 'opacity:0.5;' : ''}
          "></div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        });

        const marker = L.marker([Number(sensor.lat), Number(sensor.lng)], { icon })
          .bindPopup(
            `<div style="font-family:DM Sans,sans-serif;font-size:12px;color:#e2e8f0;background:#1a2234;padding:10px 14px;border-radius:8px;border:1px solid #2d3a52;min-width:180px;">
              <strong style="color:#38bdf8;font-size:13px;">${sensor?.sector_label}</strong><br/><br/>
              <span style="color:#94a3b8">Status:</span> <span style="color:${color};font-weight:600;text-transform:capitalize;">${sensor?.status}</span><br/>
              <span style="color:#94a3b8">Flow rate:</span> <span style="font-family:IBM Plex Mono;color:#e2e8f0;">${sensor?.flow_rate} L/s</span><br/>
              <span style="color:#94a3b8">Last reading:</span> <span style="font-family:IBM Plex Mono;color:#e2e8f0;">${sensor?.last_reading} IST</span>
            </div>`,
            { className: '' }
          );

        (marker as unknown as { addTo: (m: unknown) => void }).addTo(mapInstanceRef.current);
        markersRef.current.push(marker);

        const labelIcon = L.divIcon({
          className: '',
          html: `<div style="font-family:DM Sans,sans-serif;font-size:10px;color:${color};white-space:nowrap;margin-top:16px;font-weight:500;">${sensor?.sector_label?.split('—')?.[0]?.trim()}</div>`,
          iconSize: [100, 16],
          iconAnchor: [50, 0],
        });
        const labelMarker = L.marker([Number(sensor.lat), Number(sensor.lng)], { icon: labelIcon });
        (labelMarker as unknown as { addTo: (m: unknown) => void }).addTo(mapInstanceRef.current);
        markersRef.current.push(labelMarker);
      });
    };

    updateMarkers();
  }, [sensors]);

  return (
    <div
      ref={mapRef}
      className="w-full h-full"
      style={{ minHeight: 320, background: 'hsl(222,47%,8%)' }}
      aria-label="Ward 05 flood monitoring map showing drain sensor locations with RainViewer radar overlay"
    />
  );
}