import { useState, useMemo } from 'react';
import { MapPin, Navigation, Cloud, Clock, Car, Bike, Truck, Bus, Sun, CloudRain, CloudFog, CloudLightning, Sunrise, Search, Settings2, ArrowUpDown, Locate, Loader2 } from 'lucide-react';
import { detectLocationCity } from '../services/location.js';
import { CITIES, getCityById } from '../data/cities.js';
import { useStore } from '../store/useStore.js';

function CityPicker({ value, onChange, label, icon: Icon, valueOnly }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const selected = getCityById(value);

  const filtered = useMemo(() => {
    if (!query) return CITIES.slice(0, 8);
    const q = query.toLowerCase();
    return CITIES.filter(c =>
      c.name.toLowerCase().includes(q) || c.state.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [query]);

  return (
    <div className="relative">
      {!valueOnly && (
        <label className="label flex items-center gap-1.5 mb-1.5">
          {Icon && <Icon className="w-3 h-3" />}
          {label}
        </label>
      )}
      <button
        onClick={() => setOpen(!open)}
        className="input flex items-center justify-between text-left"
      >
        <span className="font-medium">{selected?.name || 'Select city'}</span>
        <span className="text-ink-400 text-xs">{selected?.state}</span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute z-20 left-0 right-0 mt-1 bg-white border border-ink-200 rounded-md shadow-panel max-h-72 overflow-hidden">
            <div className="p-2 border-b border-ink-100">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-ink-400" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search city..."
                  className="w-full pl-8 pr-2 py-1.5 text-sm border border-ink-200 rounded focus:outline-none focus:border-navy-500"
                />
              </div>
            </div>
            <div className="overflow-y-auto max-h-60">
              {filtered.map(c => (
                <button
                  key={c.id}
                  onClick={() => { onChange(c.id); setOpen(false); setQuery(''); }}
                  className="w-full text-left px-3 py-2 hover:bg-ink-50 flex items-center justify-between"
                >
                  <span className="text-sm font-medium text-ink-900">{c.name}</span>
                  <span className="text-xs text-ink-500">{c.state}</span>
                </button>
              ))}
              {filtered.length === 0 && (
                <div className="p-4 text-sm text-center text-ink-500">No matches</div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function ToggleGroup({ label, value, options, onChange }) {
  return (
    <div>
      <label className="label mb-1.5 block">{label}</label>
      <div className="grid grid-cols-2 gap-1 p-1 bg-ink-100 rounded-md">
        {options.map(({ value: v, label: l, icon: Icon }) => (
          <button
            key={v}
            onClick={() => onChange(v)}
            className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded text-xs font-medium transition-colors ${
              value === v
                ? 'bg-white text-navy-700 shadow-soft'
                : 'text-ink-600 hover:text-ink-900'
            }`}
          >
            {Icon && <Icon className="w-3.5 h-3.5" />}
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Sidebar() {
  const { source, target, conditions, fusion, setSource, setTarget, setCondition, setFusion, computeRoutes } = useStore();
  const [showFusion, setShowFusion] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState(null);
  const [detectedCity, setDetectedCity] = useState(null);

  const swap = () => {
    const s = source, t = target;
    setSource(t);
    setTarget(s);
  };

  const setUserLocation = useStore(s => s.setUserLocation);
  const useMyLocation = async () => {
    setLocating(true); setLocError(null);
    try {
      const result = await detectLocationCity();
      setUserLocation({ coords: result.coords, accuracy: result.accuracy });
      setSource(result.city.id);
      setDetectedCity({ name: result.city.name, distance: Math.round(result.distance) });
    } catch (err) {
      setLocError(err.code === 1 ? 'Permission denied' : 'Could not locate');
      setTimeout(() => setLocError(null), 3000);
    } finally {
      setLocating(false);
    }
  };

  return (
    <aside className="w-[88vw] sm:w-80 max-w-[340px] bg-white border-r border-ink-200 flex flex-col flex-shrink-0 overflow-hidden h-full">
      <div className="p-4 border-b border-ink-200">
        <h2 className="panel-title mb-3">
          <Navigation className="w-4 h-4 text-navy-700" />
          Plan Your Journey
        </h2>
        <div className="space-y-3 relative">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="label flex items-center gap-1.5">
                <MapPin className="w-3 h-3" />
                From
              </label>
              <button
                onClick={useMyLocation}
                disabled={locating}
                className="text-[10px] font-semibold text-navy-700 hover:text-navy-900 flex items-center gap-1 disabled:opacity-50"
                title="Use my current location"
              >
                {locating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Locate className="w-3 h-3" />}
                {locating ? 'Locating…' : 'Use my location'}
              </button>
            </div>
            <CityPicker valueOnly value={source} onChange={setSource} />
            {detectedCity && (
              <p className="text-[10px] text-emerald-700 mt-1 flex items-center gap-1">
                <Locate className="w-2.5 h-2.5" />
                Snapped to {detectedCity.name} ({detectedCity.distance}km away)
              </p>
            )}
            {locError && (
              <p className="text-[10px] text-red-600 mt-1">{locError}</p>
            )}
          </div>

          <button
            onClick={swap}
            className="absolute right-2 top-[80px] z-[1] w-7 h-7 rounded-full bg-white border border-ink-200 shadow-soft flex items-center justify-center text-ink-600 hover:text-navy-700 hover:border-navy-300 transition-colors"
            aria-label="Swap source and destination"
            title="Swap"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
          </button>
          <CityPicker label="To" icon={MapPin} value={target} onChange={setTarget} />
          <button onClick={computeRoutes} className="btn-primary w-full">
            <Navigation className="w-4 h-4" />
            Find Safest Route
          </button>
        </div>
      </div>

      <div className="p-4 border-b border-ink-200 space-y-3">
        <h3 className="panel-title">
          <Settings2 className="w-4 h-4 text-navy-700" />
          Conditions
        </h3>

        <ToggleGroup
          label="Weather"
          value={conditions.weather}
          onChange={(v) => { setCondition('weather', v); computeRoutes(); }}
          options={[
            { value: 'clear', label: 'Clear', icon: Sun },
            { value: 'rain', label: 'Rain', icon: CloudRain },
            { value: 'fog', label: 'Fog', icon: CloudFog },
            { value: 'storm', label: 'Storm', icon: CloudLightning },
          ]}
        />

        <ToggleGroup
          label="Time of Day"
          value={conditions.time}
          onChange={(v) => { setCondition('time', v); computeRoutes(); }}
          options={[
            { value: 'day', label: 'Day', icon: Sun },
            { value: 'peak', label: 'Peak', icon: Clock },
            { value: 'night', label: 'Night', icon: Cloud },
            { value: 'dawn', label: 'Dawn', icon: Sunrise },
          ]}
        />

        <ToggleGroup
          label="Vehicle"
          value={conditions.vehicle}
          onChange={(v) => { setCondition('vehicle', v); computeRoutes(); }}
          options={[
            { value: 'car', label: 'Car', icon: Car },
            { value: 'bike', label: 'Bike', icon: Bike },
            { value: 'truck', label: 'Truck', icon: Truck },
            { value: 'bus', label: 'Bus', icon: Bus },
          ]}
        />
      </div>

      <div className="p-4 flex-1 overflow-y-auto">
        <button
          onClick={() => setShowFusion(!showFusion)}
          className="text-xs font-medium text-ink-600 hover:text-ink-900 flex items-center gap-1"
        >
          {showFusion ? '▼' : '▶'} Advanced: Fusion Weights
        </button>
        {showFusion && (
          <div className="mt-3 space-y-2 text-xs">
            {Object.entries(fusion).map(([k, v]) => (
              <div key={k}>
                <div className="flex justify-between">
                  <span className="capitalize text-ink-700">{k}</span>
                  <span className="num text-navy-700">{(v * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0" max="1" step="0.05"
                  value={v}
                  onChange={(e) => {
                    const newFusion = { ...fusion, [k]: +e.target.value };
                    const total = Object.values(newFusion).reduce((s, x) => s + x, 0);
                    if (total > 0) {
                      Object.keys(newFusion).forEach(key => { newFusion[key] /= total; });
                    }
                    setFusion(newFusion);
                    computeRoutes();
                  }}
                  className="w-full accent-navy-700"
                />
              </div>
            ))}
            <p className="text-[10px] text-ink-500 italic">Auto-normalized to sum=1.0</p>
          </div>
        )}
      </div>
    </aside>
  );
}
