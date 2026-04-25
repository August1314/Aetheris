import { GoogleGenAI, Type } from "@google/genai";
import { AdventureResponse, GameState } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateNextScene(
  gameState: GameState,
  playerChoice: string
): Promise<AdventureResponse> {
  const model = "gemini-3-flash-preview";

  const prompt = `
    You are the dungeon master of an infinite choose-your-own-adventure game.
    Current Game State:
    - Location: ${gameState.location}
    - Current Quest: ${gameState.currentQuest}
    - Inventory: ${gameState.inventory.join(", ")}
    - Reputation: ${JSON.stringify(gameState.reputation)}
    - Health/Integrity: ${gameState.health}
    - Style: ${gameState.styleDescriptor}

    The player chose: "${playerChoice}"

    CONTINUE THE STORY. 
    1. Write a compelling, immersive story segment (approx 100-150 words).
    2. Provide 3 distinct choices.
    3. Update inventory, quest, and location.
    4. Update REPUTATION scores for factions or characters based on the action. 
    5. Update HEALTH/INTEGRITY (0-100) if the player took damage or healed.
    6. Describe the scene for an image generator (Style: ${gameState.styleDescriptor}).
    7. Define a dynamic background atmospheric config (primary color, secondary color, effect type, and intensity).

    IMPORTANT: Return valid JSON.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        required: ["storyText", "choices", "newInventory", "newQuest", "newLocation", "newReputation", "newHealth", "imagePrompt", "backgroundConfig"],
        properties: {
          storyText: { type: Type.STRING },
          choices: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING },
                action: { type: Type.STRING },
              },
              required: ["text", "action"],
            },
          },
          newInventory: { type: Type.ARRAY, items: { type: Type.STRING } },
          newQuest: { type: Type.STRING },
          newLocation: { type: Type.STRING },
          newReputation: { type: Type.OBJECT, additionalProperties: { type: Type.NUMBER } },
          newHealth: { type: Type.NUMBER },
          imagePrompt: { type: Type.STRING },
          backgroundConfig: {
            type: Type.OBJECT,
            required: ["primaryColor", "secondaryColor", "effectType", "intensity"],
            properties: {
              primaryColor: { type: Type.STRING, description: "HEX color matching the scene mood" },
              secondaryColor: { type: Type.STRING, description: "HEX secondary color" },
              effectType: { 
                type: Type.STRING, 
                enum: ["mist", "stars", "particles", "pulse", "none"] 
              },
              intensity: { type: Type.NUMBER, description: "0 to 1 intensity of movement" }
            }
          },
        },
      },
    },
  });

  if (!response.text) {
    throw new Error("No response from Gemini");
  }

  return JSON.parse(response.text) as AdventureResponse;
}

export async function generateInitialScene(theme: string, style: string): Promise<AdventureResponse> {
  const model = "gemini-3-flash-preview";

  const prompt = `
    Start a new infinite choose-your-own-adventure game.
    Theme: ${theme}
    Style: ${style}

    Establish the starting scene, first quest, location, initial reputation (empty or neutral), and full integrity (100).
    Provide an image prompt and a dynamic background config.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        required: ["storyText", "choices", "newInventory", "newQuest", "newLocation", "newReputation", "newHealth", "imagePrompt", "backgroundConfig"],
        properties: {
          storyText: { type: Type.STRING },
          choices: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING },
                action: { type: Type.STRING },
              },
              required: ["text", "action"],
            },
          },
          newInventory: { type: Type.ARRAY, items: { type: Type.STRING } },
          newQuest: { type: Type.STRING },
          newLocation: { type: Type.STRING },
          newReputation: { type: Type.OBJECT, additionalProperties: { type: Type.NUMBER } },
          newHealth: { type: Type.NUMBER },
          imagePrompt: { type: Type.STRING },
          backgroundConfig: {
            type: Type.OBJECT,
            required: ["primaryColor", "secondaryColor", "effectType", "intensity"],
            properties: {
              primaryColor: { type: Type.STRING, description: "HEX color" },
              secondaryColor: { type: Type.STRING, description: "HEX color" },
              effectType: { type: Type.STRING, enum: ["mist", "stars", "particles", "pulse", "none"] },
              intensity: { type: Type.NUMBER },
            }
          },
        },
      },
    },
  });

  if (!response.text) {
    throw new Error("No response from Gemini");
  }

  return JSON.parse(response.text) as AdventureResponse;
}

export async function generateImageUrl(prompt: string): Promise<string> {
  const model = "gemini-2.5-flash-image";
  const response = await ai.models.generateContent({
    model,
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      imageConfig: { aspectRatio: "16:9" },
    },
  });

  const part = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
  if (part?.inlineData?.data) {
    return `data:image/png;base64,${part.inlineData.data}`;
  }
  throw new Error("Failed to generate image");
}
