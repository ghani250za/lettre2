import { GoogleGenAI, Type, Schema } from "@google/genai";
import { SuggestionResponse } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const getSuggestions = async (
  targetPhrase: string,
  fullContext: string
): Promise<SuggestionResponse> => {
  if (!apiKey) {
    console.warn("No API Key found. Returning mock data.");
    return {
      alternatives: [
        "Alternative générique 1",
        "Une autre option possible",
        "Formulation plus formelle"
      ],
      explanation: "API Key manquante. Ceci est une réponse simulée. Veuillez configurer votre clé API pour obtenir de vraies suggestions."
    };
  }

  const prompt = `
    You are an expert French writing assistant specialized in administrative and academic correspondence.
    
    Context: The user is writing a formal letter.
    Full Letter: "${fullContext}"
    Target Phrase to Replace: "${targetPhrase}"

    Task:
    1. Provide 4 distinct, formal, and grammatically correct alternatives for the target phrase that fit seamlessly into the letter.
    2. Provide a brief explanation (in French) of the nuance or function of the original phrase (e.g., why is it polite? what does it imply?).

    Output specific JSON format.
  `;

  try {
    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        alternatives: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "List of 4 alternative phrases in French."
        },
        explanation: {
          type: Type.STRING,
          description: "Brief explanation in French about the usage of the phrase."
        }
      },
      required: ["alternatives", "explanation"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.7,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    return JSON.parse(text) as SuggestionResponse;

  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      alternatives: [],
      explanation: "Désolé, impossible de générer des suggestions pour le moment."
    };
  }
};
