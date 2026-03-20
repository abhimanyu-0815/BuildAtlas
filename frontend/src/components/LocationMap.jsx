import React, { useState, useEffect, useRef } from 'react';
import { getWeatherRisks } from '../utils/weather';
import { getSeismicRisk } from '../utils/seismic';
import { loadGoogleMapsScript, geocodeAddress, searchNearbyPlaces } from '../utils/googleMaps';

const REGIONS = ['coastal', 'inland', 'mountainous', 'urban', 'suburban', 'desert', 'tropical', 'arctic'];

export default function LocationMap({ project, onUpdate }) {
  const [weatherRisks, setWeatherRisks] = useState(null);
  const [seismicRisk, setSeismicRisk] = useState(null);
  const [address, setAddress] = useState('');
  const [nearbyPlaces, setNearbyPlaces] = useState({});
  const [loading, setLoading] = useState(false);
  const [mapsLoaded, setMapsLoaded] = useState(false);
  const mapRef = useRef(null);
  const googleMapRef = useRef(null);
  const markerRef = useRef(null);

  // Load Google Maps and initialize
  useEffect(() => {
    loadGoogleMapsScript()
      .then(() => setMapsLoaded(true))
      .catch(error => console.error('Failed to load Google Maps:', error));
  }, []);

  // Initialize map and update marker
  useEffect(() => {
    if (!mapsLoaded || !mapRef.current) return;

    const map = new window.google.maps.Map(mapRef.current, {
      zoom: 14,
      center: { lat: project.latitude, lng: project.longitude },
      styles: [
        { featureType: 'all', elementType: 'all', stylers: [{ saturation: -0.2 }] },
      ],
    });

    if (markerRef.current) {
      markerRef.current.setMap(null);
    }

    markerRef.current = new window.google.maps.Marker({
      position: { lat: project.latitude, lng: project.longitude },
      map,
      title: 'Project Location',
    });

    googleMapRef.current = map;
  }, [mapsLoaded, project.latitude, project.longitude]);

  // Fetch location insights
  useEffect(() => {
    const weather = getWeatherRisks(project.latitude, project.longitude, project.region);
    const seismic = getSeismicRisk(project.latitude, project.longitude);
    setWeatherRisks(weather);
    setSeismicRisk(seismic);
    
    // Fetch nearby infrastructure
    if (mapsLoaded) {
      fetchNearbyPlaces();
    }
  }, [project.latitude, project.longitude, project.region, mapsLoaded]);

  const fetchNearbyPlaces = async () => {
    try {
      setLoading(true);
      const placeTypes = ['hospital', 'school', 'shopping_mall', 'park', 'bus_station'];
      const results = {};

      for (const type of placeTypes) {
        try {
          const places = await searchNearbyPlaces(project.latitude, project.longitude, type, 2000);
          results[type] = places.slice(0, 3);
        } catch (error) {
          console.warn(`Failed to fetch ${type}:`, error);
          results[type] = [];
        }
      }

      setNearbyPlaces(results);
    } catch (error) {
      console.error('Error fetching nearby places:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGeocodeAddress = async () => {
    if (!address) return;
    
    try {
      setLoading(true);
      const result = await geocodeAddress(address);
      onUpdate({
        latitude: result.lat,
        longitude: result.lng,
      });
      setAddress('');
    } catch (error) {
      console.error('Geocoding error:', error);
      alert('Could not find location: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCoordChange = (field, value) => {
    const parsed = parseFloat(value) || 0;
    onUpdate({ [field]: parsed });
  };

  const riskColor = (val) => val > 0.6 ? '#ef4444' : val > 0.4 ? '#f59e0b' : '#10b981';

  return (
    <div>
      <div className="page-header">
        <h2>📍 Location Analysis</h2>
        <p>Set project location and analyze geospatial, weather, and seismic risk factors</p>
      </div>

      <div className="location-grid">
        {/* Map / Coordinate Input */}
        <div>
          <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
            <div className="card-header">
              <div className="card-title">Location Coordinates</div>
            </div>
            <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
              <div className="form-group">
                <label>Latitude</label>
                <input
                  id="location-latitude"
                  type="number"
                  value={project.latitude}
                  onChange={e => handleCoordChange('latitude', e.target.value)}
                  step="0.01"
                  min="-90"
                  max="90"
                />
              </div>
              <div className="form-group">
                <label>Longitude</label>
                <input
                  id="location-longitude"
                  type="number"
                  value={project.longitude}
                  onChange={e => handleCoordChange('longitude', e.target.value)}
                  step="0.01"
                  min="-180"
                  max="180"
                />
              </div>
              <div className="form-group">
                <label>Region</label>
                <select
                  id="location-region"
                  value={project.region}
                  onChange={e => onUpdate({ region: e.target.value })}
                >
                  {REGIONS.map(r => (
                    <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Address Search */}
          <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
            <div className="card-header">
              <div className="card-title">🔍 Search Location</div>
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
              <input
                type="text"
                placeholder="Enter address..."
                value={address}
                onChange={e => setAddress(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && handleGeocodeAddress()}
                style={{ flex: 1 }}
              />
              <button
                onClick={handleGeocodeAddress}
                disabled={!address || loading}
                style={{ cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.6 : 1 }}
              >
                {loading ? 'Searching...' : 'Go'}
              </button>
            </div>
          </div>

          {/* Google Map */}
          {mapsLoaded && (
            <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
              <div className="card-header">
                <div className="card-title">🗺️ Interactive Map</div>
              </div>
              <div
                ref={mapRef}
                style={{
                  width: '100%',
                  height: '400px',
                  borderRadius: 'calc(var(--radius-lg) - 2px)',
                  overflow: 'hidden',
                  border: '1px solid var(--border-color)',
                }}
              />
            </div>
          )}
        </div>

        {/* Risk Analysis */}
        <div>
          {weatherRisks && (
            <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
              <div className="card-header">
                <div className="card-title">🌤️ Climate Risk</div>
                <span className="badge badge-info">{weatherRisks.climateZone?.label}</span>
              </div>

              {[
                { label: 'Flood Risk', value: weatherRisks.floodRisk },
                { label: 'Heat Stress', value: weatherRisks.heatRisk },
                { label: 'Wind Hazard', value: weatherRisks.windRisk },
                { label: 'Precipitation', value: weatherRisks.precipitationRisk },
              ].map((item) => (
                <div key={item.label} className="gauge-container">
                  <div className="gauge-label">
                    <span className="label-text">{item.label}</span>
                    <span className="label-value" style={{ color: riskColor(item.value) }}>
                      {(item.value * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="gauge-track">
                    <div
                      className={`gauge-fill ${item.value < 0.3 ? 'low' : item.value < 0.5 ? 'medium' : item.value < 0.7 ? 'high' : 'critical'}`}
                      style={{ width: `${item.value * 100}%` }}
                    />
                  </div>
                </div>
              ))}

              <p style={{ marginTop: 'var(--space-md)', fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                {weatherRisks.description}
              </p>
            </div>
          )}

          {seismicRisk && (
            <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
              <div className="card-header">
                <div className="card-title">🏔️ Seismic Risk</div>
                <span className={`badge ${seismicRisk.zone <= 2 ? 'badge-success' : seismicRisk.zone <= 3 ? 'badge-warning' : 'badge-danger'}`}>
                  {seismicRisk.zoneLabel}
                </span>
              </div>

              <div className="stats-grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 'var(--space-md)' }}>
                <div className="stat-card">
                  <div className="stat-value" style={{ color: seismicRisk.zone <= 2 ? '#10b981' : seismicRisk.zone <= 3 ? '#f59e0b' : '#ef4444', fontSize: '1.5rem' }}>
                    {seismicRisk.riskLevel}
                  </div>
                  <div className="stat-label">Risk Level</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value" style={{ color: 'var(--accent-primary)', fontSize: '1.5rem' }}>
                    ×{seismicRisk.riskMultiplier}
                  </div>
                  <div className="stat-label">Cost Multiplier</div>
                </div>
              </div>

              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 'var(--space-sm)' }}>
                {seismicRisk.regionName}
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                {seismicRisk.description}
              </p>

              {seismicRisk.recommendations && (
                <ul className="recommendations" style={{ marginTop: 'var(--space-md)' }}>
                  {seismicRisk.recommendations.map((rec, i) => (
                    <li key={i}>
                      <span style={{ color: 'var(--accent-success)', flexShrink: 0 }}>✓</span>
                      {rec}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Nearby Infrastructure */}
          {Object.keys(nearbyPlaces).length > 0 && (
            <div className="glass-card">
              <div className="card-header">
                <div className="card-title">🏢 Nearby Infrastructure</div>
              </div>

              {Object.entries(nearbyPlaces).map(([type, places]) => (
                <div key={type} style={{ marginBottom: 'var(--space-md)' }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--accent-primary)', marginBottom: 'var(--space-sm)', textTransform: 'capitalize' }}>
                    {type.replace(/_/g, ' ')}
                  </div>
                  {places.length > 0 ? (
                    <ul style={{ fontSize: '0.85rem', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
                      {places.map((place, i) => (
                        <li key={i} style={{ marginBottom: 'var(--space-xs)' }}>
                          <strong>{place.name}</strong>
                          <br />
                          {place.address}
                          {place.rating && ` • ⭐ ${place.rating}`}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                      No nearby {type.replace(/_/g, ' ')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
