// Single map mode — no user-facing options
// We use Stadia OSM Bright (clean, detailed, Google-Maps-like) with Carto Voyager fallback
const PRIMARY = {
  id: 'bright',
  name: 'OSM Bright',
  tiles: ['https://tiles.stadiamaps.com/tiles/osm_bright/{z}/{x}/{y}@2x.png'],
  attribution: '© <a href="https://stadiamaps.com/">Stadia</a> · © <a href="https://www.openstreetmap.org/copyright">OSM</a>',
  maxzoom: 20,
};

const FALLBACK = {
  id: 'voyager',
  name: 'CARTO Voyager',
  tiles: ['a', 'b', 'c', 'd'].map(s =>
    `https://${s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png`
  ),
  attribution: '© <a href="https://www.openstreetmap.org/copyright">OSM</a> · © <a href="https://carto.com/attributions">CARTO</a>',
  maxzoom: 19,
};

async function ping(provider) {
  try {
    const url = provider.tiles[0].replace('{z}', '4').replace('{x}', '22').replace('{y}', '11');
    const res = await fetch(url, { method: 'GET', mode: 'cors' });
    return res.ok;
  } catch { return false; }
}

export async function selectBestProvider() {
  const ok = await ping(PRIMARY);
  return ok ? PRIMARY : FALLBACK;
}
