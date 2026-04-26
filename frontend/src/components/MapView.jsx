import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { useStore } from '../store/useStore.js';
import { CITIES, getCityById } from '../data/cities.js';
import { HOTSPOTS, getHotspotsOnRoute } from '../data/hotspots.js';
// POIs are now route-filtered via routeStats; no global lists needed here
import { Loader2, Eye, EyeOff, Layers, X, Plus, Minus, Locate, Hospital, Siren } from 'lucide-react';
import { selectBestProvider } from '../services/tiles.js';
import MobileRouteStrip from './MobileRouteStrip.jsx';

const ROUTE_COLORS = {
  BFS: '#94A3B8',
  Dijkstra: '#3B82F6',
  'A*': '#8B5CF6',
  'Safest (Risk-weighted Dijkstra)': '#10B981',
};

export default function MapView() {
  const mapRef = useRef(null);
  const containerRef = useRef(null);
  const [provider, setProvider] = useState(null);
  const [mapReady, setMapReady] = useState(false);
  const {
    routes, geometries, selectedRouteIdx, source, target,
    showHotspots, showHospitals, showPolice,
    loadingGeometry, routeStats, userLocation,
  } = useStore();

  useEffect(() => {
    let mounted = true;
    selectBestProvider().then(p => { if (mounted) setProvider(p); });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!provider || mapRef.current || !containerRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {
          base: {
            type: 'raster',
            tiles: provider.tiles,
            tileSize: 256,
            attribution: provider.attribution,
            maxzoom: provider.maxzoom,
          },
        },
        layers: [{ id: 'base', type: 'raster', source: 'base' }],
      },
      center: [78.96, 22.5],
      zoom: 4.5,
      attributionControl: false,
      maxZoom: provider.maxzoom,
    });
    map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left');
    mapRef.current = map;
    if (typeof window !== 'undefined') window.__map = map;

    map.on('load', () => {
      // Cities
      map.addSource('cities', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: CITIES.map(c => ({
            type: 'Feature',
            properties: { id: c.id, name: c.name, state: c.state },
            geometry: { type: 'Point', coordinates: c.coords },
          })),
        },
      });
      map.addLayer({
        id: 'cities-bg', type: 'circle', source: 'cities',
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 4, 2.5, 8, 5],
          'circle-color': '#1E3A8A',
          'circle-stroke-width': 1.5,
          'circle-stroke-color': '#FFFFFF',
          'circle-opacity': 0.85,
        },
      });
      map.addLayer({
        id: 'cities-label', type: 'symbol', source: 'cities', minzoom: 4.8,
        layout: {
          'text-field': ['get', 'name'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 4, 9, 8, 12],
          'text-offset': [0, 0.9],
          'text-anchor': 'top',
          'text-font': ['Open Sans Semibold', 'Arial Unicode MS Bold'],
          'text-allow-overlap': false,
        },
        paint: { 'text-color': '#1E3A8A', 'text-halo-color': '#FFFFFF', 'text-halo-width': 1.5 },
      });

      // Hotspots heat
      map.addSource('hotspots', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: HOTSPOTS.map(h => ({
            type: 'Feature',
            properties: { severity: h.severity, accident_count: h.accident_count, cause: h.cause, fatalities: h.fatalities, highway: h.highway },
            geometry: { type: 'Point', coordinates: h.coords },
          })),
        },
      });
      map.addLayer({
        id: 'hotspots-heat', type: 'heatmap', source: 'hotspots',
        paint: {
          'heatmap-weight': ['interpolate', ['linear'], ['get', 'accident_count'], 0, 0, 50, 1],
          'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 4, 1, 9, 3],
          'heatmap-color': [
            'interpolate', ['linear'], ['heatmap-density'],
            0, 'rgba(0, 0, 0, 0)',
            0.2, 'rgba(254, 240, 138, 0.35)',
            0.4, 'rgba(252, 211, 77, 0.55)',
            0.6, 'rgba(248, 113, 113, 0.65)',
            1, 'rgba(153, 27, 27, 0.85)',
          ],
          'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 4, 14, 9, 32],
          'heatmap-opacity': ['interpolate', ['linear'], ['zoom'], 4, 0.6, 9, 0.4],
        },
      }, 'cities-bg');
      map.addLayer({
        id: 'hotspots-points', type: 'circle', source: 'hotspots', minzoom: 6,
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['get', 'accident_count'], 10, 3, 50, 8],
          'circle-color': ['match', ['get', 'severity'], 'Fatal', '#991B1B', 'Serious', '#DC2626', 'Minor', '#F59E0B', '#94A3B8'],
          'circle-opacity': 0.85,
          'circle-stroke-width': 1,
          'circle-stroke-color': '#FFFFFF',
        },
      });
      map.on('click', 'hotspots-points', (e) => {
        const f = e.features[0];
        new maplibregl.Popup({ closeButton: false, offset: 12 })
          .setLngLat(f.geometry.coordinates)
          .setHTML(`
            <div style="font-family: Inter, sans-serif; font-size: 12px; padding: 4px;">
              <div style="font-weight:600; color:#1E3A8A; margin-bottom:4px;">${f.properties.highway} · Hotspot</div>
              <div><b>Common cause:</b> ${f.properties.cause}</div>
              <div><b>Severity:</b> ${f.properties.severity}</div>
              <div><b>Annual incidents:</b> ${f.properties.accident_count}</div>
            </div>`)
          .addTo(map);
      });
      map.on('mouseenter', 'hotspots-points', () => map.getCanvas().style.cursor = 'pointer');
      map.on('mouseleave', 'hotspots-points', () => map.getCanvas().style.cursor = '');

      // Hospitals — populated dynamically with route-filtered POIs
      map.addSource('hospitals', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });

      // Load custom icon SVGs (Lucide-style hospital + police badges)
      const hospitalSvg = `<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'>
        <circle cx='32' cy='32' r='28' fill='%23ffffff' stroke='%23047857' stroke-width='3'/>
        <rect x='28' y='18' width='8' height='28' rx='1.5' fill='%2310B981'/>
        <rect x='18' y='28' width='28' height='8' rx='1.5' fill='%2310B981'/>
      </svg>`;
      const policeSvg = `<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'>
        <circle cx='32' cy='32' r='28' fill='%23ffffff' stroke='%231E3A8A' stroke-width='3'/>
        <path d='M32 16 L42 22 L42 34 C42 42 32 48 32 48 C32 48 22 42 22 34 L22 22 Z' fill='%231E3A8A'/>
        <path d='M32 24 L34 30 L40 30 L35 33.5 L37 39.5 L32 36 L27 39.5 L29 33.5 L24 30 L30 30 Z' fill='%23ffffff'/>
      </svg>`;

      const loadSvgImage = (svg, name) => {
        return new Promise((resolve) => {
          const img = new Image(64, 64);
          img.onload = () => {
            if (!map.hasImage(name)) map.addImage(name, img, { pixelRatio: 2 });
            resolve();
          };
          img.onerror = () => resolve();
          img.src = 'data:image/svg+xml;utf8,' + svg.trim();
        });
      };
      Promise.all([
        loadSvgImage(hospitalSvg, 'hospital-icon'),
        loadSvgImage(policeSvg, 'police-icon'),
      ]).then(() => {
        // Halo behind hospital icon
        if (!map.getLayer('hospitals-halo')) {
          map.addLayer({
            id: 'hospitals-halo', type: 'circle', source: 'hospitals',
            layout: { visibility: 'none' },
            paint: {
              'circle-radius': ['interpolate', ['linear'], ['zoom'], 4, 12, 8, 22],
              'circle-color': '#10B981', 'circle-opacity': 0.22, 'circle-stroke-width': 0,
            },
          });
          map.addLayer({
            id: 'hospitals-icon', type: 'symbol', source: 'hospitals',
            layout: {
              visibility: 'none',
              'icon-image': 'hospital-icon',
              'icon-size': ['interpolate', ['linear'], ['zoom'], 4, 0.32, 8, 0.55],
              'icon-allow-overlap': true,
              'icon-anchor': 'center',
            },
          });
        }
        if (!map.getLayer('police-halo')) {
          map.addLayer({
            id: 'police-halo', type: 'circle', source: 'police',
            layout: { visibility: 'none' },
            paint: {
              'circle-radius': ['interpolate', ['linear'], ['zoom'], 4, 11, 8, 20],
              'circle-color': '#1E3A8A', 'circle-opacity': 0.22, 'circle-stroke-width': 0,
            },
          });
          map.addLayer({
            id: 'police-icon', type: 'symbol', source: 'police',
            layout: {
              visibility: 'none',
              'icon-image': 'police-icon',
              'icon-size': ['interpolate', ['linear'], ['zoom'], 4, 0.30, 8, 0.50],
              'icon-allow-overlap': true,
              'icon-anchor': 'center',
            },
          });
        }
      });
      map.on('click', 'hospitals-icon', (e) => {
        const f = e.features[0];
        const p = f.properties;
        new maplibregl.Popup({ closeButton: true, offset: 12, maxWidth: '280px' })
          .setLngLat(f.geometry.coordinates)
          .setHTML(`
            <div style="font-family:Inter,sans-serif;font-size:12px;padding:6px;min-width:220px;">
              <div style="font-weight:600;color:#047857;margin-bottom:2px;display:flex;align-items:center;gap:4px;">
                🏥 ${p.name}
              </div>
              <div style="font-size:11px;color:#52525B;margin-bottom:4px;">${p.type} · ${p.beds} beds</div>
              <div style="font-size:11px;margin-bottom:2px;"><b>Specialties:</b> ${p.specialties}</div>
              <div style="font-size:11px;margin-bottom:2px;">📍 ${p.address}</div>
              <div style="margin-top:6px;display:flex;gap:6px;">
                <a href="tel:${p.phone}" style="background:#D1FAE5;color:#047857;padding:4px 8px;border-radius:4px;text-decoration:none;font-weight:600;font-size:11px;">📞 ${p.phone}</a>
                <a href="tel:${p.emergency}" style="background:#FEE2E2;color:#991B1B;padding:4px 8px;border-radius:4px;text-decoration:none;font-weight:600;font-size:11px;">🚨 ${p.emergency}</a>
              </div>
              ${p.ambulance ? '<div style="font-size:10px;color:#047857;margin-top:4px;">🚑 Ambulance available</div>' : ''}
            </div>`)
          .addTo(map);
      });
      map.on('mouseenter', 'hospitals-icon', () => map.getCanvas().style.cursor = 'pointer');
      map.on('mouseleave', 'hospitals-icon', () => map.getCanvas().style.cursor = '');

      // Police — populated dynamically with route-filtered POIs
      map.addSource('police', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.on('click', 'police-icon', (e) => {
        const f = e.features[0];
        const p = f.properties;
        new maplibregl.Popup({ closeButton: true, offset: 12, maxWidth: '260px' })
          .setLngLat(f.geometry.coordinates)
          .setHTML(`
            <div style="font-family:Inter,sans-serif;font-size:12px;padding:6px;min-width:200px;">
              <div style="font-weight:600;color:#1E3A8A;margin-bottom:2px;">🚓 ${p.name}</div>
              <div style="font-size:11px;color:#52525B;margin-bottom:4px;">${p.jurisdiction} · ~${p.response_time_min}min response</div>
              <div style="font-size:11px;margin-bottom:2px;">📍 ${p.address}</div>
              <div style="margin-top:6px;display:flex;gap:6px;">
                <a href="tel:${p.phone}" style="background:#DBEAFE;color:#1E40AF;padding:4px 8px;border-radius:4px;text-decoration:none;font-weight:600;font-size:11px;">📞 ${p.phone}</a>
                <a href="tel:${p.emergency}" style="background:#FEE2E2;color:#991B1B;padding:4px 8px;border-radius:4px;text-decoration:none;font-weight:600;font-size:11px;">🚨 ${p.emergency}</a>
              </div>
            </div>`)
          .addTo(map);
      });
      map.on('mouseenter', 'police-icon', () => map.getCanvas().style.cursor = 'pointer');
      map.on('mouseleave', 'police-icon', () => map.getCanvas().style.cursor = '');

      // Route layers
      map.addSource('routes-other', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addSource('route-selected-bg', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addSource('route-selected', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addSource('route-segments', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addSource('route-waypoints', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addSource('route-blackspots', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addSource('route-flow', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addSource('user-loc', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });

      map.addLayer({
        id: 'routes-other-line', type: 'line', source: 'routes-other',
        paint: {
          'line-color': ['get', 'color'], 'line-width': 3, 'line-opacity': 0.7,
          'line-dasharray': [2, 1.5],
          'line-offset': ['match', ['get', 'idx'], 0, -8, 1, -4, 2, 4, 3, 8, 0],
        },
        layout: { 'line-cap': 'round', 'line-join': 'round' },
      });
      map.addLayer({
        id: 'route-selected-bg-line', type: 'line', source: 'route-selected-bg',
        paint: { 'line-color': '#FFFFFF', 'line-width': 11, 'line-opacity': 0.95 },
        layout: { 'line-cap': 'round', 'line-join': 'round' },
      });
      map.addLayer({
        id: 'route-segments-line', type: 'line', source: 'route-segments',
        paint: { 'line-color': ['get', 'color'], 'line-width': 7, 'line-opacity': 0.95 },
        layout: { 'line-cap': 'round', 'line-join': 'round' },
      });
      map.addLayer({
        id: 'route-selected-line', type: 'line', source: 'route-selected',
        paint: { 'line-color': ['get', 'color'], 'line-width': 5, 'line-opacity': 0.85 },
        layout: { 'line-cap': 'round', 'line-join': 'round' },
      });
      map.addLayer({
        id: 'route-flow-line', type: 'line', source: 'route-flow',
        paint: { 'line-color': '#FFFFFF', 'line-width': 2, 'line-opacity': 0.9, 'line-dasharray': [0, 4, 3] },
        layout: { 'line-cap': 'round', 'line-join': 'round' },
      });

      map.addLayer({
        id: 'route-blackspots-pulse', type: 'circle', source: 'route-blackspots',
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 4, 5, 8, 12],
          'circle-color': ['match', ['get', 'severity'], 'Fatal', '#991B1B', 'Serious', '#DC2626', 'Minor', '#F59E0B', '#94A3B8'],
          'circle-opacity': 0.25,
          'circle-stroke-width': 0,
        },
      });
      map.addLayer({
        id: 'route-blackspots-points', type: 'circle', source: 'route-blackspots',
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 4, 3, 8, 6],
          'circle-color': ['match', ['get', 'severity'], 'Fatal', '#991B1B', 'Serious', '#DC2626', 'Minor', '#F59E0B', '#94A3B8'],
          'circle-stroke-width': 1.5, 'circle-stroke-color': '#FFFFFF',
        },
      });

      map.addLayer({
        id: 'route-waypoints-bg', type: 'circle', source: 'route-waypoints',
        paint: {
          'circle-radius': 9, 'circle-color': '#FFFFFF',
          'circle-stroke-width': 3, 'circle-stroke-color': ['get', 'color'],
        },
      });
      map.addLayer({
        id: 'route-waypoints-num', type: 'symbol', source: 'route-waypoints',
        layout: {
          'text-field': ['get', 'num'], 'text-size': 11,
          'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
        },
        paint: { 'text-color': ['get', 'color'] },
      });

      // Endpoints
      map.addSource('endpoints', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({
        id: 'endpoints-pulse', type: 'circle', source: 'endpoints',
        paint: {
          'circle-radius': 18,
          'circle-color': ['match', ['get', 'role'], 'source', '#10B981', 'target', '#DC2626', '#1E3A8A'],
          'circle-opacity': 0.18, 'circle-stroke-width': 0,
        },
      });
      map.addLayer({
        id: 'endpoints-bg', type: 'circle', source: 'endpoints',
        paint: {
          'circle-radius': 13, 'circle-color': '#FFFFFF', 'circle-stroke-width': 4,
          'circle-stroke-color': ['match', ['get', 'role'], 'source', '#10B981', 'target', '#DC2626', '#1E3A8A'],
        },
      });
      map.addLayer({
        id: 'endpoints-label', type: 'symbol', source: 'endpoints',
        layout: {
          'text-field': ['match', ['get', 'role'], 'source', 'A', 'target', 'B', ''],
          'text-size': 13, 'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
        },
        paint: { 'text-color': ['match', ['get', 'role'], 'source', '#10B981', 'target', '#DC2626', '#1E3A8A'] },
      });

      // User location (pulsing blue dot, Google Maps style)
      map.addLayer({
        id: 'user-loc-pulse-outer', type: 'circle', source: 'user-loc',
        paint: { 'circle-radius': 24, 'circle-color': '#3B82F6', 'circle-opacity': 0.12, 'circle-stroke-width': 0 },
      });
      map.addLayer({
        id: 'user-loc-pulse', type: 'circle', source: 'user-loc',
        paint: { 'circle-radius': 14, 'circle-color': '#3B82F6', 'circle-opacity': 0.25, 'circle-stroke-width': 0 },
      });
      map.addLayer({
        id: 'user-loc-dot', type: 'circle', source: 'user-loc',
        paint: {
          'circle-radius': 7, 'circle-color': '#3B82F6',
          'circle-stroke-width': 3, 'circle-stroke-color': '#FFFFFF',
        },
      });

      setMapReady(true);

      // Animate dash flow
      let dashStep = 0;
      const dashArraySequence = [
        [0, 4, 3], [0.5, 4, 2.5], [1, 4, 2], [1.5, 4, 1.5],
        [2, 4, 1], [2.5, 4, 0.5], [3, 4, 0],
        [0, 0.5, 3, 3.5], [0, 1, 3, 3], [0, 1.5, 3, 2.5],
        [0, 2, 3, 2], [0, 2.5, 3, 1.5], [0, 3, 3, 1], [0, 3.5, 3, 0.5],
      ];
      function animateDash() {
        dashStep = (dashStep + 1) % dashArraySequence.length;
        if (map.getLayer('route-flow-line')) {
          map.setPaintProperty('route-flow-line', 'line-dasharray', dashArraySequence[dashStep]);
        }
        setTimeout(animateDash, 90);
      }
      animateDash();
    });

    return () => { map.remove(); mapRef.current = null; setMapReady(false); };
  }, [provider]);

  // Update routes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (!map.getSource('route-selected')) return;

    const allFeatures = routes.map((r, i) => {
      const realGeom = geometries[i]?.geometry;
      const fallbackCoords = r.path.map(id => getCityById(id).coords);
      const geometry = realGeom || { type: 'LineString', coordinates: fallbackCoords };
      return {
        type: 'Feature',
        properties: { algorithm: r.algorithm, color: ROUTE_COLORS[r.algorithm] || '#1E3A8A', idx: i },
        geometry,
      };
    });

    const selectedFeature = allFeatures[selectedRouteIdx];
    const otherFeatures = allFeatures.filter((_, i) => i !== selectedRouteIdx);
    const selectedRoute = routes[selectedRouteIdx];
    const selectedStats = routeStats[selectedRouteIdx];

    map.getSource('routes-other').setData({ type: 'FeatureCollection', features: otherFeatures });
    map.getSource('route-selected-bg').setData({ type: 'FeatureCollection', features: selectedFeature ? [selectedFeature] : [] });
    map.getSource('route-selected').setData({ type: 'FeatureCollection', features: selectedFeature ? [selectedFeature] : [] });
    map.getSource('route-flow').setData({ type: 'FeatureCollection', features: selectedFeature ? [selectedFeature] : [] });

    const segmentFeatures = [];
    if (selectedStats?.segments) {
      selectedStats.segments.forEach(seg => {
        segmentFeatures.push({
          type: 'Feature',
          properties: { color: seg.classification.color, level: seg.classification.level },
          geometry: { type: 'LineString', coordinates: [seg.fromCoords, seg.toCoords] },
        });
      });
    }
    map.getSource('route-segments').setData({ type: 'FeatureCollection', features: segmentFeatures });

    const waypointFeatures = [];
    if (selectedRoute && selectedRoute.path.length > 2) {
      selectedRoute.path.slice(1, -1).forEach((id, i) => {
        const c = getCityById(id);
        if (!c) return;
        const seg = selectedStats?.segments?.[i];
        const color = seg?.classification?.color || '#1E3A8A';
        waypointFeatures.push({
          type: 'Feature',
          properties: { num: String(i + 1), color, name: c.name },
          geometry: { type: 'Point', coordinates: c.coords },
        });
      });
    }
    map.getSource('route-waypoints').setData({ type: 'FeatureCollection', features: waypointFeatures });

    const routeHotspots = selectedRoute ? getHotspotsOnRoute(selectedRoute) : [];
    map.getSource('route-blackspots').setData({
      type: 'FeatureCollection',
      features: routeHotspots.slice(0, 50).map(h => ({
        type: 'Feature',
        properties: { severity: h.severity, accident_count: h.accident_count, cause: h.cause, fatalities: h.fatalities, highway: h.highway },
        geometry: { type: 'Point', coordinates: h.coords },
      })),
    });

    // Update hospital + police sources to ONLY show route-filtered POIs (not all India)
    const routeHospitals = selectedStats?.hospitals || [];
    const routePolice = selectedStats?.police || [];
    if (map.getSource('hospitals')) {
      map.getSource('hospitals').setData({
        type: 'FeatureCollection',
        features: routeHospitals.map(h => ({
          type: 'Feature',
          properties: { ...h, specialties: (h.specialties || []).join(', ') },
          geometry: { type: 'Point', coordinates: h.coords },
        })),
      });
    }
    if (map.getSource('police')) {
      map.getSource('police').setData({
        type: 'FeatureCollection',
        features: routePolice.map(p => ({
          type: 'Feature',
          properties: p,
          geometry: { type: 'Point', coordinates: p.coords },
        })),
      });
    }

    const sourceCity = getCityById(source);
    const targetCity = getCityById(target);
    map.getSource('endpoints').setData({
      type: 'FeatureCollection',
      features: [
        sourceCity && { type: 'Feature', properties: { role: 'source' }, geometry: { type: 'Point', coordinates: sourceCity.coords } },
        targetCity && { type: 'Feature', properties: { role: 'target' }, geometry: { type: 'Point', coordinates: targetCity.coords } },
      ].filter(Boolean),
    });

    if (selectedFeature) {
      const coords = selectedFeature.geometry.coordinates;
      const bounds = coords.reduce((b, c) => b.extend(c), new maplibregl.LngLatBounds(coords[0], coords[0]));
      const isMobile = window.innerWidth < 1024;
      const padding = isMobile ? { top: 90, bottom: 70, left: 30, right: 30 } : { top: 60, bottom: 60, left: 60, right: 60 };
      map.fitBounds(bounds, { padding, duration: 800, maxZoom: 7 });
    }
  }, [routes, geometries, selectedRouteIdx, source, target, routeStats, mapReady]);

  // User location dot
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !map.getSource('user-loc')) return;
    map.getSource('user-loc').setData({
      type: 'FeatureCollection',
      features: userLocation ? [{
        type: 'Feature',
        properties: {},
        geometry: { type: 'Point', coordinates: userLocation.coords },
      }] : [],
    });
  }, [userLocation, mapReady]);

  // Toggle layer visibility
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.getLayer('hotspots-heat')) return;
    const v = showHotspots ? 'visible' : 'none';
    map.setLayoutProperty('hotspots-heat', 'visibility', v);
    map.setLayoutProperty('hotspots-points', 'visibility', v);
  }, [showHotspots]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const apply = () => {
      if (!map.getLayer('hospitals-icon')) return false;
      const v = showHospitals ? 'visible' : 'none';
      map.setLayoutProperty('hospitals-halo', 'visibility', v);
      map.setLayoutProperty('hospitals-icon', 'visibility', v);
      return true;
    };
    if (!apply()) {
      // Layers added asynchronously after icon load — retry briefly
      const interval = setInterval(() => { if (apply()) clearInterval(interval); }, 200);
      return () => clearInterval(interval);
    }
  }, [showHospitals, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const apply = () => {
      if (!map.getLayer('police-icon')) return false;
      const v = showPolice ? 'visible' : 'none';
      map.setLayoutProperty('police-halo', 'visibility', v);
      map.setLayoutProperty('police-icon', 'visibility', v);
      return true;
    };
    if (!apply()) {
      const interval = setInterval(() => { if (apply()) clearInterval(interval); }, 200);
      return () => clearInterval(interval);
    }
  }, [showPolice, mapReady]);

  return (
    <div className="absolute inset-0">
      <div ref={containerRef} className="w-full h-full bg-ink-100" />
      <MobileRouteStrip />
      <MapControls map={mapRef.current} />
      <MapLegendCompact />
      {loadingGeometry && (
        <div className="absolute top-[88px] lg:top-4 left-1/2 -translate-x-1/2 bg-white border border-ink-200 rounded-full px-3 py-1.5 shadow-panel flex items-center gap-2 text-xs z-10">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-navy-700" />
          <span className="text-ink-700">Loading roads…</span>
        </div>
      )}
    </div>
  );
}

function MapControls({ map }) {
  const userLocation = useStore(s => s.userLocation);
  const recenter = () => {
    if (!map) return;
    if (userLocation) {
      map.flyTo({ center: userLocation.coords, zoom: 8, duration: 600 });
    } else {
      map.flyTo({ center: [78.96, 22.5], zoom: 4.5, duration: 600 });
    }
  };
  return (
    <div className="absolute top-[88px] lg:top-4 right-4 flex flex-col gap-2 z-10">
      <div className="bg-white rounded-lg shadow-panel border border-ink-200 overflow-hidden flex flex-col">
        <button onClick={() => map?.zoomIn({ duration: 300 })} className="w-9 h-9 flex items-center justify-center text-ink-700 hover:bg-ink-100 transition-colors" aria-label="Zoom in">
          <Plus className="w-4 h-4" />
        </button>
        <div className="border-t border-ink-100" />
        <button onClick={() => map?.zoomOut({ duration: 300 })} className="w-9 h-9 flex items-center justify-center text-ink-700 hover:bg-ink-100 transition-colors" aria-label="Zoom out">
          <Minus className="w-4 h-4" />
        </button>
      </div>
      <button
        onClick={recenter}
        className={`w-9 h-9 bg-white rounded-lg shadow-panel border flex items-center justify-center transition-colors ${
          userLocation ? 'border-blue-300 text-blue-700 hover:bg-blue-50' : 'border-ink-200 text-ink-700 hover:bg-ink-100'
        }`}
        aria-label="Recenter"
        title={userLocation ? 'Center on my location' : 'Reset view'}
      >
        <Locate className="w-4 h-4" />
      </button>
    </div>
  );
}

function MapLegendCompact() {
  const [open, setOpen] = useState(false);
  const { showHotspots, toggleHotspots, showHospitals, toggleHospitals, showPolice, togglePolice, geometries } = useStore();
  const usingReal = geometries.some(g => g?.source === 'openrouteservice');

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="absolute top-[88px] lg:top-4 left-4 bg-white border border-ink-200 rounded-lg shadow-panel px-3 py-2 flex items-center gap-2 text-xs font-medium text-ink-700 hover:bg-ink-50 transition-colors z-10"
      >
        <Layers className="w-4 h-4 text-navy-700" />
        Layers & Legend
      </button>
    );
  }

  return (
    <div className="absolute top-[88px] lg:top-4 left-4 bg-white border border-ink-200 rounded-lg shadow-panel p-3 text-xs space-y-2 max-w-[280px] z-10">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-1.5 font-semibold text-ink-900">
          <Layers className="w-3.5 h-3.5 text-navy-700" />
          Layers & Legend
        </div>
        <button onClick={() => setOpen(false)} className="text-ink-400 hover:text-ink-700 p-0.5">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div>
        <div className="text-[10px] uppercase tracking-wide text-ink-500 mb-1">Routes</div>
        <div className="space-y-1">
          <LegendItem color="#10B981" label="Safest" solid />
          <LegendItem color="#3B82F6" label="Dijkstra" solid />
          <LegendItem color="#8B5CF6" label="A*" solid />
          <LegendItem color="#94A3B8" label="BFS" solid />
        </div>
      </div>

      <div className="border-t border-ink-100 pt-1.5">
        <div className="text-[10px] uppercase tracking-wide text-ink-500 mb-1">Segment risk</div>
        <div className="flex items-center gap-1 text-[10px]">
          <span className="w-3 h-1.5 rounded-sm" style={{ background: '#10B981' }}></span><span>Calm</span>
          <span className="w-3 h-1.5 rounded-sm ml-1" style={{ background: '#F59E0B' }}></span><span>Alert</span>
          <span className="w-3 h-1.5 rounded-sm ml-1" style={{ background: '#EF4444' }}></span><span>Caution</span>
        </div>
      </div>

      <div className="border-t border-ink-100 pt-2 space-y-1.5">
        <div className="text-[10px] uppercase tracking-wide text-ink-500 mb-1">Toggle layers</div>
        <ToggleRow checked={showHotspots} onClick={toggleHotspots} color="#DC2626" label="Accident hotspots" />
        <ToggleRow checked={showHospitals} onClick={toggleHospitals} color="#10B981" label="Hospitals" icon={Hospital} />
        <ToggleRow checked={showPolice} onClick={togglePolice} color="#1E3A8A" label="Police stations" icon={Siren} />
      </div>

      {usingReal && (
        <div className="border-t border-ink-100 pt-2">
          <div className="text-[10px] text-emerald-700 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Real road geometry active
          </div>
        </div>
      )}
    </div>
  );
}

function ToggleRow({ checked, onClick, color, label, icon: Icon }) {
  return (
    <button onClick={onClick} className="flex items-center justify-between w-full hover:bg-ink-50 rounded px-1 py-0.5 transition-colors">
      <span className="flex items-center gap-1.5 text-ink-700">
        {Icon ? <Icon className="w-3 h-3" style={{ color }} /> : <span className="w-2 h-2 rounded-full" style={{ background: color }}></span>}
        {label}
      </span>
      <span className={`w-7 h-3.5 rounded-full relative transition-colors ${checked ? 'bg-navy-600' : 'bg-ink-200'}`}>
        <span className={`absolute top-0.5 w-2.5 h-2.5 rounded-full bg-white transition-all ${checked ? 'left-3.5' : 'left-0.5'}`}></span>
      </span>
    </button>
  );
}

function LegendItem({ color, label, solid }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className="w-5 h-1 rounded-full"
        style={{
          background: solid ? color : `repeating-linear-gradient(90deg, ${color} 0 4px, transparent 4px 7px)`,
        }}
      ></span>
      <span className="text-ink-700">{label}</span>
    </div>
  );
}
