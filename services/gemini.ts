
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Product } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const geminiService = {
  /**
   * Semantic Search: Uses Gemini to rank products based on a natural language query.
   */
  async semanticSearch(query: string, products: Product[]): Promise<string[]> {
    if (!query || products.length === 0) return products.map(p => p.id);

    try {
      const productSummary = products.map(p => ({
        id: p.id,
        title: p.title,
        description: p.description,
        category: p.category
      }));

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analyze this search query: "${query}". Return a JSON array of Product IDs from the provided list, ordered by relevance. If not relevant at all, omit from array.
        
        Products: ${JSON.stringify(productSummary)}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        }
      });

      return JSON.parse(response.text || '[]');
    } catch (error) {
      console.error("Gemini Search Error:", error);
      return products.map(p => p.id);
    }
  },

  /**
   * Text Enhancement: Polishes product descriptions for sellers.
   */
  async improveDescription(title: string, description: string): Promise<string> {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `I have a product titled "${title}". Here is the current description: "${description}". Please rewrite this into a professional, compelling, and SEO-friendly marketplace description that highlights benefits and features. Keep it under 200 words.`,
      });
      return response.text || description;
    } catch (error) {
      console.error("Gemini Improvement Error:", error);
      return description;
    }
  },

  /**
   * AI Voice Summary: Generates an audio explanation of the product.
   */
  async generateProductAudio(product: Product): Promise<ArrayBuffer | null> {
    try {
      const prompt = `Explain this product briefly and enthusiastically for a buyer. Title: ${product.title}. Description: ${product.description}. Price: $${product.price}. Mention that we have ${product.stockQty} items left in stock.`;
      
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) return null;

      // Manual decode since we are in a browser environment
      const binaryString = atob(base64Audio);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      return bytes.buffer;
    } catch (error) {
      console.error("Gemini TTS Error:", error);
      return null;
    }
  }
};

/**
 * Helper to play PCM data returned by Gemini TTS
 */
export async function playPCM(buffer: ArrayBuffer) {
  const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  const dataInt16 = new Int16Array(buffer);
  const frameCount = dataInt16.length;
  const audioBuffer = ctx.createBuffer(1, frameCount, 24000);
  const channelData = audioBuffer.getChannelData(0);
  for (let i = 0; i < frameCount; i++) {
    channelData[i] = dataInt16[i] / 32768.0;
  }

  const source = ctx.createBufferSource();
  source.buffer = audioBuffer;
  source.connect(ctx.destination);
  source.start();
  return source;
}
