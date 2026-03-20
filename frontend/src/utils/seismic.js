/**
 * BuildAtlas — Seismic Risk Model
 *
 * Simulated seismic zone classification based on geographic coordinates.
 * Returns zone level (1–5), risk multiplier, PGA estimate, and description.
 *
 * In production, integrate USGS Earthquake Hazards API or
 * Global Seismic Hazard Assessment Program (GSHAP) data.
 */

/**
 * Known high-seismic regions (simplified polygonal bounds).
 * Each region has a base zone level (1-5, with 5 being highest risk).
 */
const SEISMIC_REGIONS = [
  // Pacific Ring of Fire — Japan
  { latMin: 30, latMax: 46, lonMin: 128, lonMax: 146, zone: 5, name: 'Japan (Ring of Fire)' },
  // Pacific Ring of Fire — West Coast US
  { latMin: 32, latMax: 50, lonMin: -125, lonMax: -115, zone: 4, name: 'US West Coast' },
  // Himalayan Seismic Belt
  { latMin: 26, latMax: 37, lonMin: 70, lonMax: 100, zone: 4, name: 'Himalayan Belt' },
  // Mediterranean — Turkey/Greece
  { latMin: 34, latMax: 42, lonMin: 24, lonMax: 44, zone: 4, name: 'Turkey-Greece Zone' },
  // Indonesia
  { latMin: -10, latMax: 6, lonMin: 95, lonMax: 141, zone: 5, name: 'Indonesia' },
  // Chile/Peru
  { latMin: -45, latMax: -5, lonMin: -80, lonMax: -68, zone: 4, name: 'Andean Subduction Zone' },
  // New Zealand
  { latMin: -48, latMax: -34, lonMin: 165, lonMax: 180, zone: 4, name: 'New Zealand' },
  // Iran
  { latMin: 25, latMax: 40, lonMin: 44, lonMax: 63, zone: 3, name: 'Iran Plateau' },
  // Italy
  { latMin: 36, latMax: 46, lonMin: 7, lonMax: 19, zone: 3, name: 'Italian Peninsula' },
  // Central US (New Madrid)
  { latMin: 34, latMax: 39, lonMin: -92, lonMax: -87, zone: 2, name: 'New Madrid Zone' },
  // Indian Peninsula
  { latMin: 8, latMax: 26, lonMin: 68, lonMax: 88, zone: 2, name: 'Indian Peninsula' },
];

/**
 * Look up seismic zone from coordinates.
 * @param {number} latitude
 * @param {number} longitude
 * @returns {object} Seismic risk assessment
 */
export function getSeismicRisk(latitude = 28.6, longitude = 77.2) {
  // Find matching region
  const matchedRegion = SEISMIC_REGIONS.find(r =>
    latitude >= r.latMin && latitude <= r.latMax &&
    longitude >= r.lonMin && longitude <= r.lonMax
  );

  const zone = matchedRegion ? matchedRegion.zone : 1;
  const regionName = matchedRegion ? matchedRegion.name : 'Low Seismicity Region';

  // Risk multiplier (used to adjust cost and resilience)
  const riskMultipliers = {
    1: 1.0,
    2: 1.08,
    3: 1.15,
    4: 1.25,
    5: 1.40,
  };

  // Peak Ground Acceleration estimate (g)
  const pgaEstimates = {
    1: 0.05,
    2: 0.10,
    3: 0.20,
    4: 0.30,
    5: 0.45,
  };

  // Zone descriptions
  const descriptions = {
    1: 'Minimal seismic hazard. Standard construction practices sufficient.',
    2: 'Low seismic hazard. Basic seismic considerations recommended.',
    3: 'Moderate seismic hazard. Seismic-resistant design required.',
    4: 'High seismic hazard. Advanced seismic engineering mandatory.',
    5: 'Very high seismic hazard. Maximum seismic protection required.',
  };

  // Structural recommendations by zone
  const recommendations = {
    1: ['Standard foundation design', 'No special seismic requirements'],
    2: ['Reinforced masonry or concrete frames', 'Basic lateral force resistance'],
    3: [
      'Moment-resistant frames required',
      'Seismic isolation consideration',
      'Regular structural monitoring',
    ],
    4: [
      'Base isolation systems strongly recommended',
      'Energy dissipation devices',
      'Redundant structural systems',
      'Seismic gap provision for adjacent structures',
    ],
    5: [
      'Base isolation mandatory',
      'Advanced damping systems',
      'Performance-based seismic design',
      'Real-time structural health monitoring',
      'Emergency response integration',
    ],
  };

  return {
    zone,
    zoneLabel: `Zone ${zone}`,
    regionName,
    riskMultiplier: riskMultipliers[zone],
    pgaEstimate: pgaEstimates[zone],
    riskLevel: zone <= 2 ? 'Low' : zone <= 3 ? 'Moderate' : zone <= 4 ? 'High' : 'Very High',
    description: descriptions[zone],
    recommendations: recommendations[zone],
    coordinates: { latitude, longitude },
  };
}

/**
 * Get seismic cost adjustment factor.
 * @param {number} latitude
 * @param {number} longitude
 * @returns {number} Cost multiplier (1.0 = no adjustment)
 */
export function getSeismicCostMultiplier(latitude, longitude) {
  const risk = getSeismicRisk(latitude, longitude);
  return risk.riskMultiplier;
}
