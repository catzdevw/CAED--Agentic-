import { GoogleGenAI } from '@google/genai';
import { config } from '../config';

let client: GoogleGenAI | undefined;

function getClient() {
  if (!config.geminiApiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  if (!client) client = new GoogleGenAI({ apiKey: config.geminiApiKey });
  return client;
}

export async function generateGemini(prompt: string, systemInstruction?: string) {
  const input = systemInstruction
    ? systemInstruction.trim() + '\n\nUSER REQUEST:\n' + prompt.trim()
    : prompt.trim();

  const response = await getClient().models.generateContent({
    model: config.geminiModel,
    contents: input,
  });

  return {
    model: config.geminiModel,
    text: String(response.text || ''),
  };
}
