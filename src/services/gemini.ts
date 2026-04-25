import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface FinancialInput {
  income: number;
  rent: number;
  food: number;
  transport: number;
  other: number;
  city: string;
  skills: string;
}

export interface AnalysisResult {
  summary: string;
  advice: string;
  savingsPlan: string;
  businessIdeas: string[];
  recommendation: string;
}

export async function analyzeBudget(input: FinancialInput): Promise<AnalysisResult> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `
      You are an expert financial coach for young African entrepreneurs. 
      Analyze the following budget and profile:
      - Monthly Income: ${input.income}
      - Rent: ${input.rent}
      - Food: ${input.food}
      - Transport: ${input.transport}
      - Other Expenses: ${input.other}
      - City: ${input.city}
      - Skills: ${input.skills}
    `,
    config: {
      systemInstruction: "You are a pragmatic, encouraging financial coach for African youth. Focus on local context and low-capital business ideas.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING, description: "A brief summary of their financial health." },
          advice: { type: Type.STRING, description: "Actionable tips to cut costs." },
          savingsPlan: { type: Type.STRING, description: "A realistic 3-month savings goal." },
          businessIdeas: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "3 specific small business ideas based on their skills and city."
          },
          recommendation: { type: Type.STRING, description: "The single most important next step." }
        },
        required: ["summary", "advice", "savingsPlan", "businessIdeas", "recommendation"]
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}");
  } catch (e) {
    console.error("JSON Parse Error:", e);
    throw new Error("Failed to parse AI response");
  }
}
