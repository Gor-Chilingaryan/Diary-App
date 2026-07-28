export type AITone = 'friendly' | 'strict' | 'philosophical';

export interface UserProfile {
  name: string;
  mainMotivator: string;
  aiTone: AITone;
  hobbies?: string;
}
