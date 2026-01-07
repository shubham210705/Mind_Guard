
import { GoogleGenAI, Type } from "@google/genai";
import { StressLevel, Category } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getCalmingMessage(stressLevel: StressLevel, mood: string, category: Category) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a personalized calming message for a user who is a ${category}. 
      They are currently experiencing ${stressLevel} stress and feeling ${mood}. 
      The message should be 2-4 lines, empathetic, supportive, and human. 
      Do NOT be clinical or sound like a medical authority.`,
      config: {
        temperature: 0.7,
        topP: 0.9,
      }
    });
    return response.text;
  } catch (error) {
    console.error("Error generating calming message:", error);
    return "Take a deep breath. You're doing the best you can, and that's more than enough. We're here with you.";
  }
}

export async function getRecommendations(stressLevel: StressLevel, category: Category) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `As MindGuard AI, recommend tailored content for a ${category} with ${stressLevel} stress levels. 
      Return a list of content items including one of each: Long Video, Reel/Short, Quote, Shayari, and Stand-up Comedy. 
      Ensure the tone adapts to the stress level.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING, description: 'Content type (e.g., Quote, Video)' },
              title: { type: Type.STRING, description: 'A short catchy title or the quote itself' },
              description: { type: Type.STRING, description: 'Why it helps with their current stress' },
              url: { type: Type.STRING, description: 'Placeholder URL' }
            },
            required: ["type", "title", "description"]
          }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error generating recommendations:", error);
    return [];
  }
}
