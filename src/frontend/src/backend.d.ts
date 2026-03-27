import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
  __kind__: "Some";
  value: T;
}
export interface None {
  __kind__: "None";
}
export type Option<T> = Some<T> | None;

export interface Character {
  id: string;
  name: string;
  description: string;
  personality: string;
  backstory: string;
  appearance: string;
  speakingStyle: string;
  avatarColor: string;
  createdAt: bigint;
  isDefault: boolean;
}

export interface Message {
  role: string;
  content: string;
}

export interface backendInterface {
  setApiKey(key: string): Promise<void>;
  createCharacter(character: Character): Promise<Character>;
  getCharacters(): Promise<Character[]>;
  getCharacter(id: string): Promise<Option<Character>>;
  updateCharacter(updated: Character): Promise<Option<Character>>;
  deleteCharacter(id: string): Promise<boolean>;
  sendMessage(characterId: string, messages: Message[]): Promise<string>;
}
