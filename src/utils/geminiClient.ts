/**
 * Client-side fetch wrappers for NourishLink AI's server-side Gemini API routes.
 * Never imports @google/genai or touches API keys in the browser.
 */

export interface FoodInspectionRequest {
  imageBase64?: string;
  imageMimeType?: string;
  dishName?: string;
  category?: string;
  portions?: number;
  cookingTime?: string;
  temperatureC?: number;
  dietary?: string;
  language?: string;
}

export interface FoodInspectionResponse {
  detectedDishName: string;
  recommendedCategoryId: string;
  freshnessScore: number;
  confidencePercent: number;
  haccpGrade: string;
  safeHoldingMinutes: number;
  dietaryClassification: 'veg' | 'jain' | 'halal';
  allergens: string[];
  primaryPathogenRisk: string;
  recommendedContainment: string;
  handlingGuidance: string;
  visualObservations: string;
}

export interface ArrheniusAdviceRequest {
  foodName: string;
  category: string;
  pathogen: string;
  eaKjMol: number;
  tempCelsius: number;
  elapsedHours: number;
  rateFactor: number;
  effectiveSafeHours: number;
  remainingHours: number;
  currentLogCFU: number;
  containmentMode: string;
  language?: string;
}

export interface ArrheniusAdviceResponse {
  verdictBadge: string;
  riskSummary: string;
  microbialReasoning: string;
  logisticsDirective: string;
  thermalIntervention: string;
  beneficiaryEligibility: string;
  actionChecklist: string[];
}

export interface ScoutSmsResponse {
  facilityName: string;
  category:
    | 'Shelter'
    | 'Railway Camp'
    | 'Brick Kiln'
    | 'Slum Cluster'
    | 'Hospital Ward'
    | 'Orphanage';
  location: string;
  headcount: number;
  children: number;
  elderly: number;
  urgency: string;
  nutritionalPriority: string;
  parsedSummary: string;
  detectedLanguage: string;
}

export interface AssistantChatResponse {
  reply: string;
  suggestedAction?: 'quick-rescue' | 'arrhenius' | 'donate' | 'census';
}

async function postJson<T>(url: string, payload: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof data?.error === 'string' && data.error.length > 0
        ? data.error
        : `Request failed with status ${res.status}`;
    throw new Error(message);
  }
  return data as T;
}

export function requestFoodInspection(
  payload: FoodInspectionRequest
): Promise<FoodInspectionResponse> {
  return postJson<FoodInspectionResponse>('/api/gemini/inspect-food', payload);
}

export function requestArrheniusAdvice(
  payload: ArrheniusAdviceRequest
): Promise<ArrheniusAdviceResponse> {
  return postJson<ArrheniusAdviceResponse>('/api/gemini/arrhenius-advice', payload);
}

export function requestScoutSmsParse(
  rawSms: string,
  language?: string
): Promise<ScoutSmsResponse> {
  return postJson<ScoutSmsResponse>('/api/gemini/parse-scout-sms', { rawSms, language });
}

export function requestAssistantChat(payload: {
  messages: { role: 'user' | 'assistant'; text: string }[];
  languageName?: string;
  activePortal?: string;
}): Promise<AssistantChatResponse> {
  return postJson<AssistantChatResponse>('/api/gemini/assistant-chat', payload);
}
