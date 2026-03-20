/**
 * BuildAtlas — Weather / Climate Risk Model
 *
 * Deterministic climate risk assessment based on latitude, longitude,
 * and region classification. Returns risk factors used by the
 * Resilience and Failure modules.
 *
 * This is a simulation model using engineering-grounded heuristics,
 * not live weather data. In production, integrate NOAA / OpenWeather APIs.
 */

/**
 * Climate zone classification by latitude band.
 */
function getClimateZone(latitude) {
  const absLat = Math.abs(latitude);
  if (absLat < 10) return { zone: 'equatorial', label: 'Equatorial', tempRange: [24, 33] };
  if (absLat < 23.5) return { zone: 'tropical', label: 'Tropical', tempRange: [20, 35] };
  if (absLat < 35) return { zone: 'subtropical', label: 'Subtropical', tempRange: [10, 32] };
  if (absLat < 55) return { zone: 'temperate', label: 'Temperate', tempRange: [-5, 28] };
  if (absLat < 66.5) return { zone: 'subarctic', label: 'Subarctic', tempRange: [-30, 15] };
  return { zone: 'arctic', label: 'Arctic', tempRange: [-45, 5] };
}

/**
 * Compute weather risk factors for a given location.
 * @param {number} latitude - Latitude (-90 to 90)
 * @param {number} longitude - Longitude (-180 to 180)
 * @param {string} [region] - Optional region override
 * @returns {object} Risk factors object
 */
export function getWeatherRisks(latitude = 28.6, longitude = 77.2, region = null) {
  const climate = getClimateZone(latitude);

  // Base risk factors by climate zone
  const zoneRisks = {
    equatorial:  { flood: 0.7, heat: 0.8, wind: 0.6, precipitation: 0.8 },
    tropical:    { flood: 0.65, heat: 0.75, wind: 0.55, precipitation: 0.7 },
    subtropical: { flood: 0.5, heat: 0.6, wind: 0.4, precipitation: 0.5 },
    temperate:   { flood: 0.35, heat: 0.3, wind: 0.35, precipitation: 0.45 },
    subarctic:   { flood: 0.2, heat: 0.05, wind: 0.5, precipitation: 0.3 },
    arctic:      { flood: 0.15, heat: 0.02, wind: 0.6, precipitation: 0.2 },
  };

  const base = zoneRisks[climate.zone];

  // Coastal proximity modifier (rough heuristic based on longitude patterns)
  const coastalModifier = isLikelyCoastal(latitude, longitude) ? 0.15 : 0;

  // Elevation modifier (simulated — mountainous regions at certain lat/long)
  const elevationModifier = isLikelyMountainous(latitude, longitude) ? -0.1 : 0;

  // Region override adjustments
  const regionMods = {
    coastal:      { flood: 0.2, wind: 0.15 },
    inland:       { flood: -0.1, wind: -0.1 },
    mountainous:  { flood: 0.05, wind: 0.1, heat: -0.15 },
    urban:        { heat: 0.15, flood: 0.1 },  // Urban heat island
    suburban:     { heat: 0.05 },
    desert:       { heat: 0.25, flood: -0.2, precipitation: -0.3 },
    tropical:     { flood: 0.15, heat: 0.1, precipitation: 0.15 },
    arctic:       { heat: -0.3, wind: 0.1 },
  };

  const regMod = region && regionMods[region] ? regionMods[region] : {};

  const floodRisk = clamp(base.flood + coastalModifier + (regMod.flood || 0), 0, 1);
  const heatRisk = clamp(base.heat + (regMod.heat || 0), 0, 1);
  const windRisk = clamp(base.wind + coastalModifier * 0.5 + elevationModifier + (regMod.wind || 0), 0, 1);
  const precipRisk = clamp(base.precipitation + (regMod.precipitation || 0), 0, 1);

  return {
    climateZone: climate,
    floodRisk: round3(floodRisk),
    heatRisk: round3(heatRisk),
    windRisk: round3(windRisk),
    precipitationRisk: round3(precipRisk),
    overallClimateRisk: round3((floodRisk + heatRisk + windRisk + precipRisk) / 4),
    description: describeRisk(floodRisk, heatRisk, windRisk, precipRisk, climate),
  };
}

/**
 * Rough heuristic: is the location likely coastal?
 */
function isLikelyCoastal(lat, lon) {
  // Simplified: known coastal longitude bands
  const absLon = Math.abs(lon);
  if (Math.abs(lat) > 60) return absLon > 10;
  // Coastal regions by continent edges
  if (lon > 120 || lon < -110) return true;  // Pacific coasts
  if (lon > -10 && lon < 5 && lat > 30 && lat < 60) return true; // Western Europe
  if (lat > 20 && lat < 35 && lon > 65 && lon < 80) return false; // Indian subcontinent inland
  return false;
}

/**
 * Rough heuristic: is the location likely mountainous?
 */
function isLikelyMountainous(lat, lon) {
  // Himalayan belt
  if (lat > 27 && lat < 36 && lon > 72 && lon < 100) return true;
  // Andes
  if (lat > -40 && lat < 10 && lon > -80 && lon < -65) return true;
  // Alps
  if (lat > 44 && lat < 48 && lon > 5 && lon < 16) return true;
  // Rockies
  if (lat > 35 && lat < 55 && lon > -120 && lon < -105) return true;
  return false;
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function round3(val) {
  return Math.round(val * 1000) / 1000;
}

function describeRisk(flood, heat, wind, precip, climate) {
  const risks = [];
  if (flood > 0.6) risks.push('high flood risk');
  else if (flood > 0.4) risks.push('moderate flood risk');
  if (heat > 0.6) risks.push('high heat stress');
  else if (heat > 0.4) risks.push('moderate heat exposure');
  if (wind > 0.5) risks.push('significant wind hazard');
  if (precip > 0.6) risks.push('heavy precipitation expected');

  if (risks.length === 0) return `${climate.label} zone with generally favorable conditions.`;
  return `${climate.label} zone with ${risks.join(', ')}.`;
}
