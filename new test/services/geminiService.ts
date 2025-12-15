import { GoogleGenAI, Type } from "@google/genai";

// Validation helper to avoid strict content blocking if user makes a mistake,
// but helps guide them.
export const geminiService = {
  // Check if request asks for money (forbidden) and improve description
  validateAndEnhanceRequest: async (item: string, description: string) => {
    try {
      if (!process.env.API_KEY) {
        console.warn("No API Key found for Gemini");
        return { isSafe: true, suggestion: description, isMonetary: false };
      }

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const prompt = `
        You are a moderator for a charity app called "MiriCare".
        The app strictly FORBIDS asking for money or cash. Only physical items (food, clothes, etc.) are allowed.
        
        Analyze the following request:
        Item: ${item}
        Description: ${description}

        Respond in JSON with:
        1. "isMonetary": boolean (true if they are asking for money/cash/crypto)
        2. "refinedDescription": string (A warmer, polite version of the description to help them get donations. Max 30 words.)
        3. "categorySuggestion": string (Best category for this item)
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isMonetary: { type: Type.BOOLEAN },
              refinedDescription: { type: Type.STRING },
              categorySuggestion: { type: Type.STRING }
            }
          }
        }
      });

      if (response.text) {
        return JSON.parse(response.text);
      }
      return { isMonetary: false, refinedDescription: description, categorySuggestion: '' };

    } catch (error) {
      console.error("Gemini AI validation failed", error);
      // Fail open to allow usage if API fails, but warn
      return { isMonetary: false, refinedDescription: description, categorySuggestion: '' };
    }
  },

  getRewardMessage: async (points: number) => {
    try {
      if (!process.env.API_KEY) return `You earned ${points} points!`;

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Generate a short, exciting 1-sentence congratulation message for a user who just earned ${points} community points by donating to a poor family.`,
      });
      return response.text || `You earned ${points} points!`;
    } catch (e) {
      return `You earned ${points} points!`;
    }
  }
};