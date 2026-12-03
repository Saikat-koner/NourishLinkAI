import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const MODEL_ID = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'Gemini API key is not configured on the server. Please configure GEMINI_API_KEY in Settings > Secrets.'
    ) as Error & { status?: number; code?: string };
    err.status = 503;
    err.code = 'MISSING_API_KEY';
    throw err;
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: unknown) {
      lastError = error;
      const status =
        typeof error === 'object' && error !== null && 'status' in error
          ? Number((error as { status?: unknown }).status)
          : undefined;
      const isRetryable = status === 429 || status === 503 || status === 500;
      if (!isRetryable || attempt === maxRetries) {
        throw error;
      }
      const delayMs = 400 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

export interface FoodInspectionInput {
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

export interface FoodInspectionOutput {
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

export async function inspectFoodWithGemini(
  input: FoodInspectionInput
): Promise<FoodInspectionOutput> {
  const ai = getGeminiClient();

  const textPrompt = [
    'Perform a HACCP & FSSAI Section 31-C food rescue safety inspection for a commercial food surplus batch.',
    input.dishName ? `Reported dish name: ${input.dishName}` : '',
    input.category ? `Reported category: ${input.category}` : '',
    input.portions ? `Estimated portions: ${input.portions}` : '',
    input.cookingTime ? `Cooking completion time: ${input.cookingTime}` : '',
    typeof input.temperatureC === 'number' ? `Measured temperature: ${input.temperatureC}°C` : '',
    input.dietary ? `Reported dietary tag: ${input.dietary}` : '',
    input.imageBase64
      ? 'Analyze the attached tray/food photograph carefully for visual freshness, oil separation, moisture/steam cues, discoloration, container hygiene, and dish identification.'
      : 'No photo was attached; evaluate based on the reported dish metadata, culinary matrix, and thermal holding conditions.',
    'Choose recommendedCategoryId strictly from one of: legume-gravy, dairy-rich, baked-grain, steamed-rice, sweets-dessert, dry-sabzi.',
    'Choose dietaryClassification strictly from one of: veg, jain, halal.',
    'Choose haccpGrade strictly from one of: Class A+, Class A, Class B, Hold / Inspect.',
    input.language && input.language !== 'en'
      ? `Provide handlingGuidance and visualObservations in language code "${input.language}" while keeping JSON keys and enum values in English.`
      : 'Keep handlingGuidance and visualObservations concise, practical, and clear in English.',
  ]
    .filter(Boolean)
    .join('\n');

  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
  if (input.imageBase64 && input.imageMimeType) {
    parts.push({
      inlineData: {
        mimeType: input.imageMimeType,
        data: input.imageBase64,
      },
    });
  }
  parts.push({ text: textPrompt });

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_ID,
      contents: { parts },
      config: {
        systemInstruction:
          'You are a certified food safety microbiologist and FSSAI/WHO HACCP inspector for NourishLink AI. Be conservative and truthful about perishability and allergens.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            detectedDishName: { type: Type.STRING },
            recommendedCategoryId: { type: Type.STRING },
            freshnessScore: { type: Type.INTEGER },
            confidencePercent: { type: Type.NUMBER },
            haccpGrade: { type: Type.STRING },
            safeHoldingMinutes: { type: Type.INTEGER },
            dietaryClassification: { type: Type.STRING },
            allergens: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            primaryPathogenRisk: { type: Type.STRING },
            recommendedContainment: { type: Type.STRING },
            handlingGuidance: { type: Type.STRING },
            visualObservations: { type: Type.STRING },
          },
          required: [
            'detectedDishName',
            'recommendedCategoryId',
            'freshnessScore',
            'confidencePercent',
            'haccpGrade',
            'safeHoldingMinutes',
            'dietaryClassification',
            'allergens',
            'primaryPathogenRisk',
            'recommendedContainment',
            'handlingGuidance',
            'visualObservations',
          ],
        },
      },
    })
  );

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('Gemini returned an empty food inspection response.');
  }
  return JSON.parse(rawText) as FoodInspectionOutput;
}

export interface ArrheniusAdviceInput {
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

export interface ArrheniusAdviceOutput {
  verdictBadge: string;
  riskSummary: string;
  microbialReasoning: string;
  logisticsDirective: string;
  thermalIntervention: string;
  beneficiaryEligibility: string;
  actionChecklist: string[];
}

export async function analyzeArrheniusWithGemini(
  input: ArrheniusAdviceInput
): Promise<ArrheniusAdviceOutput> {
  const ai = getGeminiClient();

  const prompt = [
    'Analyze the following real-time Arrhenius microbial decay telemetry for a food rescue consignment:',
    `- Food matrix: ${input.foodName} (${input.category})`,
    `- Target pathogen: ${input.pathogen}`,
    `- Activation Energy (Ea): ${input.eaKjMol} kJ/mol`,
    `- Current core temperature: ${input.tempCelsius}°C`,
    `- Containment protocol: ${input.containmentMode}`,
    `- Elapsed time since cooking: ${input.elapsedHours} hours`,
    `- Arrhenius kinetic rate multiplier (k/k_ref): ${input.rateFactor}x`,
    `- Effective total shelf-life at current temperature: ${input.effectiveSafeHours} hours`,
    `- Remaining safe consumption window: ${input.remainingHours} hours`,
    `- Predicted microbial load: ${input.currentLogCFU} log10 CFU/g (HACCP limit = 5.0, spoilage = 6.0)`,
    '',
    'Provide a concise, scientifically grounded operational briefing for dispatchers. If CFU >= 6.0 or remainingHours <= 0, explicitly mandate rejection from human consumption and diversion to a bio-gas/compost digester. If CFU >= 5.0 or remainingHours < 1.5, exclude infants/elderly wards and require immediate thermal intervention or priority routing.',
    input.language && input.language !== 'en'
      ? `Write all field values in language code "${input.language}".`
      : 'Write all field values clearly and concisely in English.',
  ].join('\n');

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_ID,
      contents: prompt,
      config: {
        systemInstruction:
          'You are a senior food microbiology and cold-chain logistics advisor for NourishLink AI. Ground every recommendation in WHO/FSSAI HACCP standards and Arrhenius reaction kinetics. Never approve spoiled food for human consumption.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            verdictBadge: { type: Type.STRING },
            riskSummary: { type: Type.STRING },
            microbialReasoning: { type: Type.STRING },
            logisticsDirective: { type: Type.STRING },
            thermalIntervention: { type: Type.STRING },
            beneficiaryEligibility: { type: Type.STRING },
            actionChecklist: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: [
            'verdictBadge',
            'riskSummary',
            'microbialReasoning',
            'logisticsDirective',
            'thermalIntervention',
            'beneficiaryEligibility',
            'actionChecklist',
          ],
        },
      },
    })
  );

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('Gemini returned an empty Arrhenius safety briefing.');
  }
  return JSON.parse(rawText) as ArrheniusAdviceOutput;
}

export interface ScoutSmsInput {
  rawSms: string;
  language?: string;
}

export interface ScoutSmsOutput {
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

export async function parseScoutSmsWithGemini(input: ScoutSmsInput): Promise<ScoutSmsOutput> {
  const ai = getGeminiClient();

  const prompt = [
    'Extract structured humanitarian food-need census telemetry from this raw grassroots field scout SMS (which may be written in English, Hindi, Punjabi, Hinglish, or any global language with abbreviations):',
    `RAW SMS: "${input.rawSms}"`,
    '',
    'Rules:',
    '- category MUST be strictly one of: Shelter, Railway Camp, Brick Kiln, Slum Cluster, Hospital Ward, Orphanage.',
    '- headcount MUST be a realistic positive integer (if families are mentioned without exact person count, estimate ~4 people per family and note it in parsedSummary).',
    '- children and elderly MUST be non-negative integers <= headcount.',
    '- parsedSummary should be a crisp one-sentence verification note for the operations feed.',
  ].join('\n');

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_ID,
      contents: prompt,
      config: {
        systemInstruction:
          'You are an emergency humanitarian intake NLP parser for NourishLink AI. Accurately extract shelter details, headcount demographics, urgency, and dietary needs from noisy field SMS reports.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            facilityName: { type: Type.STRING },
            category: { type: Type.STRING },
            location: { type: Type.STRING },
            headcount: { type: Type.INTEGER },
            children: { type: Type.INTEGER },
            elderly: { type: Type.INTEGER },
            urgency: { type: Type.STRING },
            nutritionalPriority: { type: Type.STRING },
            parsedSummary: { type: Type.STRING },
            detectedLanguage: { type: Type.STRING },
          },
          required: [
            'facilityName',
            'category',
            'location',
            'headcount',
            'children',
            'elderly',
            'urgency',
            'nutritionalPriority',
            'parsedSummary',
            'detectedLanguage',
          ],
        },
      },
    })
  );

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('Gemini returned an empty SMS parse result.');
  }

  const parsed = JSON.parse(rawText) as ScoutSmsOutput;
  const validCategories = [
    'Shelter',
    'Railway Camp',
    'Brick Kiln',
    'Slum Cluster',
    'Hospital Ward',
    'Orphanage',
  ] as const;
  if (!validCategories.includes(parsed.category)) {
    parsed.category = 'Shelter';
  }
  parsed.headcount = Math.max(1, Math.round(parsed.headcount || 10));
  parsed.children = Math.max(0, Math.min(parsed.headcount, Math.round(parsed.children || 0)));
  parsed.elderly = Math.max(
    0,
    Math.min(parsed.headcount - parsed.children, Math.round(parsed.elderly || 0))
  );
  return parsed;
}

export interface AssistantChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export interface AssistantChatInput {
  messages: AssistantChatMessage[];
  languageName?: string;
  activePortal?: string;
}

export async function chatWithOperationsAssistant(
  input: AssistantChatInput
): Promise<{ reply: string; suggestedAction?: 'quick-rescue' | 'arrhenius' | 'donate' | 'census' }> {
  const ai = getGeminiClient();

  const history = input.messages.slice(-12);
  const latestMessage = history[history.length - 1]?.text ?? '';
  const priorTurns = history
    .slice(0, -1)
    .map((m) => `${m.role === 'user' ? 'User' : 'Coordinator'}: ${m.text}`)
    .join('\n');

  const prompt = [
    priorTurns ? `Conversation history:\n${priorTurns}\n` : '',
    `User's active portal: ${input.activePortal || 'home'}`,
    `Preferred user language: ${input.languageName || 'English (Global)'}`,
    `Latest user message: ${latestMessage}`,
  ]
    .filter(Boolean)
    .join('\n');

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_ID,
      contents: prompt,
      config: {
        systemInstruction: [
          'You are the 24/7 NourishLink AI Operations & Food Rescue Coordinator.',
          'Answer concisely (2-4 short sentences max) in the user’s preferred language (or the language they wrote in).',
          'Key platform facts you know:',
          '- Toll-free 24/7 emergency rescue hotline: 1800-NOURISH (1800-668-7474).',
          '- Good Samaritan Legal Shield: FSSAI Section 31-C grants statutory donor immunity for good-faith surplus donations transferred to certified redistribution nodes.',
          '- Tax credits: Verified commercial donations generate Form 10BE compliant 80G tax deduction records and ESG carbon-diversion logs.',
          '- HACCP thermal rules: Hot meals must stay >= 63°C; chilled meals <= 4°C; 5°C–60°C is the Temperature Danger Zone (TDZ). Non-compliant food is diverted to bio-gas digesters, never humans.',
          '- Modules available: Donate Food Surplus (with Vision AI inspection), Receiver Hub, Community Need Census & Batch Slicer, Arrhenius Decay Predictor, CVRPTW Fleet Dispatch, and 40 languages.',
          'Also set suggestedAction to "quick-rescue", "arrhenius", "donate", "census", or "none" if a direct button would help the user.',
        ].join('\n'),
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: { type: Type.STRING },
            suggestedAction: { type: Type.STRING },
          },
          required: ['reply', 'suggestedAction'],
        },
      },
    })
  );

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('Gemini returned an empty assistant response.');
  }

  const data = JSON.parse(rawText) as { reply: string; suggestedAction?: string };
  const validActions = ['quick-rescue', 'arrhenius', 'donate', 'census'] as const;
  const action = validActions.find((a) => a === data.suggestedAction);
  return {
    reply: data.reply,
    suggestedAction: action,
  };
}
