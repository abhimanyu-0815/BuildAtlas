/**
 * BuildAtlas API Client
 * Handles all requests to the FastAPI backend
 */

const API_BASE_URL = 'http://127.0.0.1:8000/api';

// Helper function for API calls
async function apiCall(endpoint, method = 'GET', data = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  };

  if (data && (method === 'POST' || method === 'PUT')) {
    options.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`API call failed for ${endpoint}:`, error);
    throw error;
  }
}

// Cost Estimation
export async function estimateCost(projectData) {
  return apiCall('/estimate-cost', 'POST', {
    building_type: projectData.building_type || 'commercial',
    area_sqm: projectData.area_sqm || 2500,
    floors: projectData.floors || 10,
    material: projectData.material || 'concrete',
    region: projectData.region || 'urban',
    budget: projectData.budget || 5000000,
    safety_features: projectData.safety_features || 3,
  });
}

// Schedule Planning
export async function generateSchedule(projectData) {
  return apiCall('/generate-schedule', 'POST', {
    building_type: projectData.building_type || 'commercial',
    area_sqm: projectData.area_sqm || 2500,
    floors: projectData.floors || 10,
    budget: projectData.budget || 5000000,
  });
}

// Failure Risk Prediction
export async function predictFailure(projectData) {
  return apiCall('/predict-failure', 'POST', {
    building_type: projectData.building_type || 'commercial',
    area_sqm: projectData.area_sqm || 2500,
    floors: projectData.floors || 10,
    material: projectData.material || 'concrete',
    region: projectData.region || 'urban',
    budget: projectData.budget || 5000000,
    safety_features: projectData.safety_features || 3,
  });
}

// Resilience Score
export async function getResilienceScore(projectData) {
  return apiCall('/resilience-score', 'POST', {
    building_type: projectData.building_type || 'commercial',
    area_sqm: projectData.area_sqm || 2500,
    floors: projectData.floors || 10,
    material: projectData.material || 'concrete',
    region: projectData.region || 'urban',
  });
}

// Blueprint Generation
export async function generateBlueprint(projectData) {
  return apiCall('/generate-blueprint', 'POST', {
    building_type: projectData.building_type || 'commercial',
    area_sqm: projectData.area_sqm || 2500,
    floors: projectData.floors || 10,
    material: projectData.material || 'concrete',
  });
}

// Scenario Simulation
export async function simulateScenario(projectData, scenario) {
  return apiCall('/simulate-scenario', 'POST', {
    ...projectData,
    scenario_type: scenario || 'cost_optimized',
  });
}

// AI Chat
export async function chatWithCopilot(message) {
  return apiCall('/chat', 'POST', {
    message,
  });
}

// Health Check
export async function healthCheck() {
  return apiCall('/health', 'GET');
}
