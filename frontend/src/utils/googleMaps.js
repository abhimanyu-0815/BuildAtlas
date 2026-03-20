/**
 * Google Maps Integration Utility
 * Handles location queries, geocoding, and location-based insights
 */

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
const MAPS_SCRIPT_ID = 'google-maps-script';

/**
 * Load Google Maps script dynamically
 */
export const loadGoogleMapsScript = () => {
  return new Promise((resolve, reject) => {
    // Check if already loaded
    if (window.google && window.google.maps) {
      resolve();
      return;
    }

    // Check if script already added to DOM
    if (document.getElementById(MAPS_SCRIPT_ID)) {
      const checkInterval = setInterval(() => {
        if (window.google && window.google.maps) {
          clearInterval(checkInterval);
          resolve();
        }
      }, 100);
      return;
    }

    if (!GOOGLE_MAPS_API_KEY) {
      reject(new Error('VITE_GOOGLE_MAPS_API_KEY not configured'));
      return;
    }

    const script = document.createElement('script');
    script.id = MAPS_SCRIPT_ID;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places,geometry`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      if (window.google && window.google.maps) {
        resolve();
      } else {
        reject(new Error('Google Maps failed to load'));
      }
    };

    script.onerror = () => {
      reject(new Error('Failed to load Google Maps script'));
    };

    document.body.appendChild(script);
  });
};

/**
 * Geocode address to coordinates
 */
export const geocodeAddress = async (address) => {
  try {
    await loadGoogleMapsScript();
    
    const geocoder = new window.google.maps.Geocoder();
    const result = await new Promise((resolve, reject) => {
      geocoder.geocode({ address }, (results, status) => {
        if (status === 'OK') {
          resolve(results[0]);
        } else {
          reject(new Error(`Geocoding failed: ${status}`));
        }
      });
    });

    return {
      lat: result.geometry.location.lat(),
      lng: result.geometry.location.lng(),
      address: result.formatted_address,
      placeId: result.place_id,
    };
  } catch (error) {
    console.error('Geocoding error:', error);
    throw error;
  }
};

/**
 * Reverse geocode coordinates to address
 */
export const reverseGeocode = async (lat, lng) => {
  try {
    await loadGoogleMapsScript();
    
    const geocoder = new window.google.maps.Geocoder();
    const result = await new Promise((resolve, reject) => {
      geocoder.geocode({ location: { lat, lng } }, (results, status) => {
        if (status === 'OK' && results.length > 0) {
          resolve(results[0]);
        } else {
          reject(new Error(`Reverse geocoding failed: ${status}`));
        }
      });
    });

    return {
      address: result.formatted_address,
      placeId: result.place_id,
      components: result.address_components,
    };
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    throw error;
  }
};

/**
 * Get place details from Google Places API
 */
export const getPlaceDetails = async (placeId) => {
  try {
    await loadGoogleMapsScript();
    
    const service = new window.google.maps.places.PlacesService(document.createElement('div'));
    
    const details = await new Promise((resolve, reject) => {
      service.getDetails(
        {
          placeId,
          fields: ['name', 'formatted_address', 'geometry', 'opening_hours', 'photos', 'types', 'rating', 'user_ratings_total', 'website', 'formatted_phone_number'],
        },
        (place, status) => {
          if (status === 'OK') {
            resolve(place);
          } else {
            reject(new Error(`Place details failed: ${status}`));
          }
        }
      );
    });

    return details;
  } catch (error) {
    console.error('Place details error:', error);
    throw error;
  }
};

/**
 * Search nearby places
 */
export const searchNearbyPlaces = async (lat, lng, placeType, radiusMeters = 1000) => {
  try {
    await loadGoogleMapsScript();
    
    const service = new window.google.maps.places.PlacesService(document.createElement('div'));
    const location = new window.google.maps.LatLng(lat, lng);

    const results = await new Promise((resolve, reject) => {
      service.nearbySearch(
        {
          location,
          radius: radiusMeters,
          type: placeType,
        },
        (results, status) => {
          if (status === 'OK') {
            resolve(results || []);
          } else {
            reject(new Error(`Nearby search failed: ${status}`));
          }
        }
      );
    });

    return results.map(place => ({
      name: place.name,
      lat: place.geometry.location.lat(),
      lng: place.geometry.location.lng(),
      address: place.vicinity,
      placeId: place.place_id,
      types: place.types,
      rating: place.rating,
      userRatingsTotal: place.user_ratings_total,
    }));
  } catch (error) {
    console.error('Nearby search error:', error);
    throw error;
  }
};

/**
 * Calculate distance between two coordinates
 */
export const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
};

export default {
  loadGoogleMapsScript,
  geocodeAddress,
  reverseGeocode,
  getPlaceDetails,
  searchNearbyPlaces,
  calculateDistance,
};
