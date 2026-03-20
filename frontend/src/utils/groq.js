/**
 * BuildAtlas — Groq LLM API Wrapper
 * 
 * Provides async chat completion via the Groq API.
 * Reads the API key from Vite environment variables.
 * Falls back to backend /api/chat proxy if no client-side key.
 */

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'llama-3.3-70b-versatile';

/**
 * Send a chat completion request to Groq.
 * @param {string} message - User message
 * @param {object} [projectContext] - Optional project context to include
 * @param {Array<{role: string, content: string}>} [history] - Chat history
 * @returns {Promise<{response: string, model: string}>}
 */
export async function queryGroq(message, projectContext = null, history = []) {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;

  // If no client-side API key, use the backend proxy
  if (!apiKey) {
    return queryViaBackend(message, projectContext);
  }

  const systemPrompt = buildSystemPrompt(projectContext);

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.slice(-10), // Keep last 10 messages for context
    { role: 'user', content: message },
  ];

  try {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages,
        temperature: 0.7,
        max_tokens: 1024,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `Groq API error: ${response.status}`);
    }

    const data = await response.json();
    return {
      response: data.choices[0].message.content,
      model: data.model || GROQ_MODEL,
    };
  } catch (error) {
    console.error('[Groq] API call failed:', error);
    // Fall back to backend proxy
    return queryViaBackend(message, projectContext);
  }
}

/**
 * Fall back to the backend /api/chat endpoint.
 */
async function queryViaBackend(message, projectContext) {
  const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
  try {
    const response = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        context: projectContext,
      }),
    });

    if (!response.ok) {
      throw new Error(`Backend chat error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('[Groq] Backend proxy also failed:', error);
    return {
      response: 'I apologize, but I\'m unable to connect to the AI service at the moment. Please check your API key configuration or try again later.',
      model: 'fallback',
    };
  }
}

/**
 * Build a context-aware system prompt for construction domain.
 */
function buildSystemPrompt(projectContext) {
  let prompt = `You are BuildAtlas Copilot, an expert AI construction intelligence assistant with deep expertise in:

**Core Competencies:**
- Cost Estimation & Budget Optimization: Apply parametric, analogous, and bottom-up estimation techniques
- Project Scheduling: Critical path method, resource leveling, schedule compression, timeline optimization
- Risk Management: Identify construction risks, probability-severity assessment, mitigation strategies
- Material Science: Structural materials (RCC, Steel, Composite), selection criteria, cost-benefit analysis
- Geotechnical Engineering: Soil analysis, foundation design, seismic considerations, bearing capacity
- Resilience & Disaster Safety: Earthquake (ductility, shear walls, damping), flood (waterproofing, elevation), fire safety, structural redundancy
- Construction Schedules: Labor productivity (250-500 workers = 3-4 mo per phase), equipment logistics, weather impacts
- Indian Building Codes: IS 13920 (ductile RCC), IS 1893 (seismic), IS 875 (loads), NFPA 101 (fire)
- Cost Drivers: Labor (35-40%), Materials (40-45%), Equipment (10-15%), Contingency (8-10%)

**Response Guidelines:**
- Be specific and quantitative: give ranges, percentages, formulas when applicable
- Reference Indian standards (IS codes) and construction best practices
- Provide actionable recommendations with trade-offs (cost vs. quality vs. speed)
- Consider the project context provided below when giving advice
- Flag risks early and suggest mitigation measures
- Ask clarifying questions if context is incomplete
- Use simple technical language, avoid jargon explanations`;

  if (projectContext) {
    prompt += '\n\n**Current Project Context:**';
    if (projectContext.buildingType) prompt += `\n- Building Type: ${projectContext.buildingType}`;
    if (projectContext.area) prompt += `\n- Built-up Area: ${projectContext.area.toLocaleString()} m²`;
    if (projectContext.floors) prompt += `\n- Number of Floors: ${projectContext.floors}`;
    if (projectContext.budget) prompt += `\n- Budget: ₹${projectContext.budget} Crores`;
    if (projectContext.material) prompt += `\n- Primary Structure: ${projectContext.material}`;
    if (projectContext.location) prompt += `\n- Location: ${projectContext.location}`;
    if (projectContext.seismicZone) prompt += `\n- Seismic Zone: ${projectContext.seismicZone} (IS 1893)`;
    if (projectContext.soilType) prompt += `\n- Soil Type: ${projectContext.soilType}`;
    if (projectContext.weatherCondition) prompt += `\n- Climate: ${projectContext.weatherCondition}`;
    if (projectContext.workerCount) prompt += `\n- Labor Force: ${projectContext.workerCount} workers`;
    if (projectContext.safetyLevel) prompt += `\n- Safety Standards: ${projectContext.safetyLevel}`;
  }

  return prompt;
}
