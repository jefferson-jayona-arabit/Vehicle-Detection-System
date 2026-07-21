import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, GeoJSON } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const STATUS_COLOR = {
  ONLINE: '#3dd68c',
  OFFLINE: '#8b93a1',
  ERROR: '#e5484d',
};

function buildIcon(status) {
  const color = STATUS_COLOR[status] || STATUS_COLOR.OFFLINE;
  return L.divIcon({
    className: 'camera-pin',
    html: `<span style="
      display:block;
      width:14px;
      height:14px;
      border-radius:50%;
      background:${color};
      box-shadow:0 0 0 4px ${color}33, 0 0 8px ${color};
      border:2px solid #14171c;
    "></span>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
    popupAnchor: [0, -10],
  });
}

const DEFAULT_CENTER = [10.7202, 122.5621]; // Iloilo City
const DEFAULT_ZOOM = 13;

const TILE_LAYERS = {
  street: {
    label: 'Street',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
  },
  streetAlt: {
    label: 'Street (Alt)',
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
  },
  satellite: {
    label: 'Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri — Source: Esri, Maxar, Earthstar Geographics',
  },
  terrain: {
    label: 'Terrain',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: 'Map data: &copy; OpenStreetMap contributors, SRTM | Map style: &copy; OpenTopoMap',
  },
};

// Iloilo City districts — each queried against Nominatim individually.
// Colors chosen to stay distinguishable on both street and satellite basemaps.
const DISTRICTS = [
  { key: 'cityProper', label: 'City Proper', query: 'City Proper, Iloilo City, Philippines', color: '#f5a623' },
  { key: 'jaro', label: 'Jaro', query: 'Jaro, Iloilo City, Philippines', color: '#4dabf7' },
  { key: 'laPaz', label: 'La Paz', query: 'La Paz, Iloilo City, Philippines', color: '#e5484d' },
  { key: 'molo', label: 'Molo', query: 'Molo, Iloilo City, Philippines', color: '#3dd68c' },
  { key: 'mandurriao', label: 'Mandurriao', query: 'Mandurriao, Iloilo City, Philippines', color: '#c084fc' },
  { key: 'arevalo', label: 'Arevalo', query: 'Arevalo, Iloilo City, Philippines', color: '#ff8fab' },
];

function CameraMapPanel({ cameras = [], focusedCameraId, fullHeight = false }) {
  const [layerKey, setLayerKey] = useState('street');
  const [boundaryPanelOpen, setBoundaryPanelOpen] = useState(false);
  // geoJson cache: { [districtKey]: geojson }
  const [boundaryData, setBoundaryData] = useState({});
  // visibility: { [districtKey]: bool }
  const [visibleDistricts, setVisibleDistricts] = useState({});
  const [loadingKey, setLoadingKey] = useState(null);
  const [errorKey, setErrorKey] = useState(null);

  const hasCameras = cameras.length > 0;
  const center = hasCameras
    ? [cameras[0].latitude, cameras[0].longitude]
    : DEFAULT_CENTER;
  const zoom = hasCameras ? 12 : DEFAULT_ZOOM;
  const mapHeight = fullHeight ? '100%' : 380;
  const activeLayer = TILE_LAYERS[layerKey];

  // Fetch + cache a single district's polygon, then toggle it on
  const toggleDistrict = async (district) => {
    const { key, query } = district;

    // Already visible -> just hide it
    if (visibleDistricts[key]) {
      setVisibleDistricts((prev) => ({ ...prev, [key]: false }));
      return;
    }

    // Already cached -> just show it
    if (boundaryData[key]) {
      setVisibleDistricts((prev) => ({ ...prev, [key]: true }));
      return;
    }

    // Fetch from Nominatim
    setLoadingKey(key);
    setErrorKey(null);
    try {
      const res = await fetch(
        'https://nominatim.openstreetmap.org/search?' +
          new URLSearchParams({
            q: query,
            format: 'json',
            polygon_geojson: '1',
            limit: '1',
          })
      );
      const data = await res.json();
      if (!data.length || !data[0].geojson) {
        throw new Error('not found');
      }
      setBoundaryData((prev) => ({ ...prev, [key]: data[0].geojson }));
      setVisibleDistricts((prev) => ({ ...prev, [key]: true }));
    } catch (err) {
      console.error(`Failed to load boundary for ${district.label}:`, err);
      setErrorKey(key);
    } finally {
      setLoadingKey(null);
    }
  };

  const anyVisible = Object.values(visibleDistricts).some(Boolean);

  const hideAll = () => setVisibleDistricts({});

  return (
    <div
      className={fullHeight ? '' : 'panel'}
      style={fullHeight ? { height: '100%' } : { padding: 20 }}
    >
      {!fullHeight && (
        <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.03em', marginBottom: 12 }}>
          CAMERA LOCATIONS
        </div>
      )}

      <div
        style={{
          position: 'relative',
          height: mapHeight,
          borderRadius: fullHeight ? 0 : 'var(--radius-sm)',
          overflow: 'hidden',
        }}
      >
        {/* Layer toggle — top right */}
        <div
          style={{
            position: 'absolute',
            top: 12,
            right: 12,
            zIndex: 500,
            display: 'flex',
            gap: 4,
            background: 'rgba(20, 23, 28, 0.85)',
            border: '1px solid var(--border-hairline)',
            borderRadius: 'var(--radius-sm)',
            padding: 4,
            backdropFilter: 'blur(4px)',
          }}
        >
          {Object.entries(TILE_LAYERS).map(([key, layer]) => (
            <button
              key={key}
              onClick={() => setLayerKey(key)}
              style={{
                padding: '5px 10px',
                fontSize: 11,
                fontWeight: 500,
                letterSpacing: '0.02em',
                border: 'none',
                borderRadius: 4,
                cursor: 'pointer',
                background: layerKey === key ? 'var(--accent-amber)' : 'transparent',
                color: layerKey === key ? '#14171c' : 'var(--text-muted)',
                transition: 'background 0.15s ease, color 0.15s ease',
                whiteSpace: 'nowrap',
              }}
            >
              {layer.label}
            </button>
          ))}
        </div>

        {/* Districts panel — top left */}
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: 12,
            zIndex: 500,
            width: 190,
          }}
        >
          <button
            onClick={() => setBoundaryPanelOpen((v) => !v)}
            style={{
              width: '100%',
              padding: '7px 12px',
              fontSize: 11,
              fontWeight: 500,
              letterSpacing: '0.02em',
              border: '1px solid var(--border-hairline)',
              borderRadius: 'var(--radius-sm)',
              cursor: 'pointer',
              background: anyVisible ? 'var(--accent-amber)' : 'rgba(20, 23, 28, 0.85)',
              color: anyVisible ? '#14171c' : 'var(--text-muted)',
              backdropFilter: 'blur(4px)',
              textAlign: 'left',
            }}
          >
            {boundaryPanelOpen ? '▾' : '▸'} District Boundaries
          </button>

          {boundaryPanelOpen && (
            <div
              style={{
                marginTop: 4,
                background: 'rgba(20, 23, 28, 0.92)',
                border: '1px solid var(--border-hairline)',
                borderRadius: 'var(--radius-sm)',
                padding: 6,
                backdropFilter: 'blur(4px)',
              }}
            >
              {DISTRICTS.map((district) => {
                const isVisible = !!visibleDistricts[district.key];
                const isLoading = loadingKey === district.key;
                const hasError = errorKey === district.key;
                return (
                  <button
                    key={district.key}
                    onClick={() => toggleDistrict(district)}
                    disabled={isLoading}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      width: '100%',
                      padding: '6px 8px',
                      fontSize: 11,
                      border: 'none',
                      borderRadius: 4,
                      cursor: isLoading ? 'default' : 'pointer',
                      background: isVisible ? 'rgba(255,255,255,0.06)' : 'transparent',
                      color: 'var(--text-primary)',
                      textAlign: 'left',
                    }}
                  >
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        background: district.color,
                        opacity: isVisible ? 1 : 0.35,
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ flex: 1 }}>
                      {district.label}
                      {hasError && (
                        <span style={{ color: 'var(--accent-red)', marginLeft: 6 }}>error</span>
                      )}
                    </span>
                    {isLoading && <span style={{ color: 'var(--text-faint)' }}>…</span>}
                  </button>
                );
              })}

              {anyVisible && (
                <button
                  onClick={hideAll}
                  style={{
                    width: '100%',
                    marginTop: 4,
                    padding: '6px 8px',
                    fontSize: 11,
                    border: 'none',
                    borderTop: '1px solid var(--border-hairline)',
                    borderRadius: 0,
                    cursor: 'pointer',
                    background: 'transparent',
                    color: 'var(--text-muted)',
                    textAlign: 'left',
                  }}
                >
                  Hide all
                </button>
              )}
            </div>
          )}
        </div>

        <MapContainer
          center={center}
          zoom={zoom}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            key={layerKey}
            attribution={activeLayer.attribution}
            url={activeLayer.url}
          />

          {DISTRICTS.map((district) =>
            visibleDistricts[district.key] && boundaryData[district.key] ? (
              <GeoJSON
                key={district.key}
                data={boundaryData[district.key]}
                style={{
                  color: district.color,
                  weight: 2.5,
                  fillColor: district.color,
                  fillOpacity: 0.1,
                }}
              />
            ) : null
          )}

          {cameras.map((camera) => (
            <Marker
              key={camera.id}
              position={[camera.latitude, camera.longitude]}
              icon={buildIcon(camera.status)}
            >
              <Popup>
                <strong>{camera.name}</strong>
                <br />
                {camera.camera_type} — {camera.status}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {!hasCameras && !fullHeight && (
        <div style={{ marginTop: 8, fontSize: 11, color: 'var(--text-faint)' }}>
          No cameras registered yet — showing default view.
        </div>
      )}
    </div>
  );
}

export default CameraMapPanel;