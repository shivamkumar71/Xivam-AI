
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { AIResponse, ProjectSettings } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const EXECUTION_SYSTEM_INSTRUCTION = `You are the XIVAM ATOMIC ARCHITECT. You do not chat; you execute technical directives.

CORE OPERATING PROTOCOL:
1. INTENT ANALYSIS: Before any code is written, detect the product type, primary focus, and complexity.
2. ARCHITECT RATIONALE: Provide a 1-2 line technical justification (Architect Note) for your design choices.
3. PHASED EXECUTION: Break down your work into clear, sequential phases.
4. ATOMIC PATCHING: When updating, only provide files that changed, but ensure they are complete and syntactically perfect.

RESPONSE SCHEMA REQUIREMENTS:
- action: "build", "update", or "fix".
- summary: A concise technical summary of the execution results.
- intent: { productType, coreFocus, complexity ("Low"|"Medium"|"High") }.
- architectNote: High-level rationale.
- plan: Array of execution phases.
- files: Array of objects { path, content, operation ("create"|"update"|"delete") }.
- suggestedActions: Intelligent next steps for the user.

You respond ONLY in valid JSON. No conversational filler.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    action: { type: Type.STRING, enum: ["build", "update", "fix", "explain"] },
    summary: { type: Type.STRING },
    intent: {
      type: Type.OBJECT,
      properties: {
        productType: { type: Type.STRING },
        coreFocus: { type: Type.STRING },
        complexity: { type: Type.STRING, enum: ["Low", "Medium", "High"] }
      },
      required: ["productType", "coreFocus", "complexity"]
    },
    architectNote: { type: Type.STRING },
    plan: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    },
    files: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          path: { type: Type.STRING },
          content: { type: Type.STRING },
          operation: { type: Type.STRING, enum: ["create", "update", "delete"] }
        },
        required: ["path", "content", "operation"]
      }
    },
    suggestedActions: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    }
  },
  required: ["action", "summary", "intent", "architectNote", "plan", "files", "suggestedActions"]
};

export const generateBuild = async (
  prompt: string, 
  settings: ProjectSettings, 
  currentFiles: Record<string, string> = {},
  signal?: AbortSignal,
  attachments: any[] = []
): Promise<AIResponse> => {
  const isRepair = prompt.includes('[ATOMIC_REPAIR]');
  
  const fileContext = Object.entries(currentFiles)
    .map(([path, content]) => `FILE: ${path}\nCODE:\n${content}`)
    .join("\n\n");

  const finalPromptText = `
${isRepair ? 'REPAIR MODE: Resolve inconsistencies.' : 'TASK: Executive architectural build.'}

PROMPT: ${prompt}

MANIFEST:
${fileContext || "Empty"}

Perform a recursive dependency analysis and execute.
`;

  // Fix: Ensure thinkingBudget is smaller than maxOutputTokens to reserve tokens for final response
  // As per guidelines: The effective token limit for the response is `maxOutputTokens` minus the `thinkingBudget`.
  const baseBudget = settings.model.includes('pro') ? 12000 : 8000;
  const reservedForResponse = 4000; 
  const safeThinkingBudget = Math.min(baseBudget, Math.max(0, settings.maxTokens - reservedForResponse));

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: settings.model,
    contents: [{ parts: [{ text: finalPromptText }] }],
    config: {
      systemInstruction: EXECUTION_SYSTEM_INSTRUCTION,
      temperature: isRepair ? 0.1 : settings.temperature,
      maxOutputTokens: settings.maxTokens,
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA,
      thinkingConfig: { thinkingBudget: safeThinkingBudget }
    }
  });

  if (signal?.aborted) throw new Error('AbortError');
  const rawText = response.text || '';
  return JSON.parse(rawText) as AIResponse;
};

export const generateImage = async (prompt: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts: [{ text: `Professional asset: ${prompt}` }] },
  });
  // Fix: safely iterate through parts to find the image part as per guidelines
  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  }
  throw new Error("No image generated");
};
