# BuildAtlas — Google Maps Integration Guide

## Overview

BuildAtlas now includes **Google Maps integration** for the LocationMap component, enabling:

1. **Interactive Maps** — View project location on Google Maps with real-time markers
2. **Address Geocoding** — Search for locations by address and auto-populate coordinates
3. **Nearby Infrastructure** — Discover hospitals, schools, public transport, parks, and shopping centers
4. **Location-Based Recommendations** — Get construction suggestions based on geospatial analysis
5. **Risk Assessment** — Seismic, flood, fire, and heat risk analysis per location

---

## Setup Instructions

### 1. Get Google Maps API Key

1. **Create a Google Cloud Project:**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project (e.g., "BuildAtlas")

2. **Enable Required APIs:**
   - Search for "Maps JavaScript API" → Enable
   - Search for "Places API" → Enable
   - Search for "Geocoding API" → Enable

3. **Create API Key:**
   - Go to Credentials → Create Credentials → API Key
   - Copy the API key

4. **Restrict API Key (Recommended):**
   - In the API Key details, set "Application Restrictions" to "HTTP referrers"
   - Add: `http://localhost:5173` (development) and your production domain

### 2. Configure Frontend Environment

Edit `frontend/.env`:

```bash
# Google Maps API key (get from https://console.cloud.google.com)
VITE_GOOGLE_MAPS_API_KEY=YOUR_API_KEY_HERE

# Other configs
VITE_API_BASE_URL=http://localhost:8000
VITE_GROQ_API_KEY=...
```

### 3. Verify Setup

Stop and restart the frontend dev server:

```bash
cd frontend
npm run dev
```

The LocationMap component should now:
- Display an interactive Google Map
- Allow address search
- Show nearby infrastructure
- Display risk factors

---

## Features

### Interactive Map

- **Drag & Pan**: Navigate the map freely
- **Zoom**: Use scroll wheel or zoom controls
- **Location Marker**: Red marker shows project location
- **Auto-Center**: Map centers on entered coordinates

### Address Search

1. Click the search box in the Location panel
2. Type an address (e.g., "Times Square, New York")
3. Press Enter or click "Go"
4. Coordinates auto-update; map recenters

### Nearby Infrastructure

The map analyzes nearby places within 2km:

- **Hospitals** — Medical services
- **Schools** — Education facilities
- **Shopping Malls** — Commercial proximity
- **Parks** — Recreation amenities
- **Bus Stations** — Public transport

Each location shows name, distance, and rating (if available).

### Risk Assessment

Location-based risk factors:

| Risk Type | Description | Threshold |
|-----------|-------------|-----------|
| **Seismic** | Earthquake hazard | High >0.6 |
| **Flood** | Water inundation risk | High >0.6 |
| **Fire** | Fire propagation risk | High >0.5 |
| **Heat** | Extreme temperature | High >0.7 |

### Construction Recommendations

The system suggests improvements based on:

- Location-specific risks (e.g., "Implement earthquake-resistant design")
- Building type requirements (e.g., hospitals need redundant utilities)
- Material properties (e.g., fire risk for wood)
- Project scale (e.g., phase development for large areas)

---

## API Endpoints

### Location Insights Endpoint

**POST** `/api/location-insights`

**Request:**
```json
{
  "latitude": 40.7128,
  "longitude": -74.0060,
  "building_type": "commercial",
  "material": "steel",
  "region": "urban",
  "area_sqm": 5000
}
```

**Response:**
```json
{
  "latitude": 40.7128,
  "longitude": -74.0060,
  "risk_factors": {
    "seismic": 0.3,
    "flood": 0.5,
    "fire": 0.2,
    "heat": 0.7,
    "overall": 0.425
  },
  "nearby_infrastructure": {
    "hospitals": 2.3,
    "schools": 1.1,
    "public_transport": 0.8,
    "parks": 0.5
  },
  "recommendations": [
    "High heat exposure detected. Use reflective roofing...",
    "Commercial building requires proper HVAC design..."
  ],
  "investment_priority": "Medium"
}
```

---

## Utilities

### `utils/googleMaps.js`

Provides helper functions:

```javascript
// Load Google Maps script dynamically
await loadGoogleMapsScript();

// Geocode address to coordinates
const result = await geocodeAddress("Times Square, NYC");
// Returns: { lat, lng, address, placeId }

// Reverse geocode
const addr = await reverseGeocode(40.7128, -74.0060);
// Returns: { address, placeId, components }

// Search nearby places
const hospitals = await searchNearbyPlaces(lat, lng, 'hospital', 2000);
// Returns: [{ name, lat, lng, address, rating }, ...]

// Calculate distance
const distance = calculateDistance(lat1, lng1, lat2, lng2);
// Returns: distance in km
```

---

## Troubleshooting

### Map not displaying

- Verify `VITE_GOOGLE_MAPS_API_KEY` is set in `frontend/.env`
- Check browser console for API errors
- Ensure Maps JavaScript API is enabled in Google Cloud Console

### Address search returns "Invalid API Key"

- Confirm API key is correct and not expired
- Check API key restrictions allow your domain/localhost
- Enable Geocoding API in Google Cloud Console

### "Places API not initialized"

- Ensure Places API is enabled in Google Cloud Console
- May take 5-10 minutes after enabling to activate

### Map shows but no markers/places

- Check browser network tab for failed requests
- Verify latitude/longitude are valid (-90 to 90, -180 to 180)
- Inspect browser console for JavaScript errors

---

## Cost Considerations

Google Maps API is **free up to certain quotas**:

- Maps JavaScript API: 1,000 requests/day free
- Geocoding API: 7,500 requests/month free
- Places API: 1,000 requests/month free

For production with high usage, consider:
- Caching geocoding results
- Limiting nearby place searches
- Using pagination for results
- Monitoring API usage in Cloud Console

---

## Next Steps

1. Add more sophisticated risk models based on location
2. Integrate satellite/street view imagery
3. Add historical weather/climate data integration
4. Create heatmaps for construction hazards
5. Suggest alternative locations based on risk profile

