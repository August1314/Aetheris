export interface GameState {
  inventory: string[];
  currentQuest: string;
  location: string;
  history: Scene[];
  styleDescriptor: string; // Used for consistency in image generation
  reputation: Record<string, number>; // Faction/Character -> score
  health: number; // 0-100 system integrity/health
  theme: string; // The game world theme
  saveDate?: string;
}

export interface Scene {
  id: string;
  text: string;
  imageUrl?: string;
  choices: Choice[];
  adventureLog: string; // Short summary for context
}

export interface Choice {
  text: string;
  action: string;
}

export interface AdventureResponse {
  storyText: string;
  choices: Choice[];
  newInventory: string[];
  newQuest: string;
  newLocation: string;
  newReputation: Record<string, number>;
  newHealth: number;
  imagePrompt: string;
}
